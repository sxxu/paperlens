import type { Express, RequestHandler } from "express";
import { createServer, type Server } from "http";
import { timingSafeEqual } from "node:crypto";
import { waitUntil } from "@vercel/functions";
import { storage } from "./storage";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";
import { ObjectStorageService } from "./replit_integrations/object_storage";
import { complete } from "./claude";
import { reserveUsage, usageStatus, cancelBeforeInference, UsageError, type Permit } from "./usage";
import { pool } from "./db";
import { seedNewsIfEmpty, getLastFullRefresh, promotePaperToFeed, refreshFeed, refreshCitations, updateLastRefreshed, dedupeNewsItems } from "./auto-seed";
import { initScheduler } from "./scheduler";
import { getCitationsForPapers } from "./semantic-scholar";
import { getPrivateBlobStream, getUserStoragePrefix } from "./replit_integrations/object_storage/vercelBlob";


// Simple schema for paper creation - only requires file info
const createPaperInputSchema = z.object({
  title: z.string().min(1),
  fileUrl: z.string(),
  filePath: z.string(),
});

const requireAdmin: RequestHandler = (req, res, next) => {
  const email = (req.user as any)?.claims?.email;
  const allowedEmails = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
  if (!email || !allowedEmails.includes(String(email).toLowerCase())) {
    return res.status(403).json({ message: "Administrator access is required." });
  }
  next();
};

function scheduleBackground(task: Promise<unknown>) {
  if (process.env.VERCEL === "1") {
    waitUntil(task);
  } else {
    void task;
  }
}

function hasValidCronSecret(authorization: string | undefined): boolean {
  const expected = process.env.CRON_SECRET;
  if (!expected || !authorization?.startsWith("Bearer ")) return false;
  const supplied = authorization.slice("Bearer ".length);
  const expectedBuffer = Buffer.from(expected);
  const suppliedBuffer = Buffer.from(supplied);
  return expectedBuffer.length === suppliedBuffer.length &&
    timingSafeEqual(expectedBuffer, suppliedBuffer);
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Register integrations
  await setupAuth(app);
  registerAuthRoutes(app);
  registerChatRoutes(app);
  if (process.env.VERCEL !== "1" && process.env.AUTH_PROVIDER !== "clerk") {
    const { registerImageRoutes } = await import("./replit_integrations/image");
    registerImageRoutes(app);
  }
  registerObjectStorageRoutes(app);

  // Vercel functions are short-lived. Their initial deployment uses the
  // explicit feed sync command; the scheduled route handles later refreshes.
  if (process.env.VERCEL !== "1") {
    await seedNewsIfEmpty();
    initScheduler();
  }

  app.get("/api/usage", isAuthenticated, async (req, res) => {
    try { res.json(await usageStatus((req.user as any).claims)); }
    catch { res.status(503).json({ message: "Usage temporarily unavailable" }); }
  });

  // Papers API
  app.get("/api/papers", isAuthenticated, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    const papers = await storage.getPapers(userId);
    // Enrich with summaries
    const papersWithSummary = await Promise.all(papers.map(async (p) => {
      const summary = await storage.getSummaryByPaperId(p.id);
      return { ...p, summary };
    }));
    res.json(papersWithSummary);
  });

  app.get("/api/papers/:id", isAuthenticated, async (req, res) => {
    const id = parseInt(req.params.id);
    const userId = (req.user as any).claims.sub;
    const paper = await storage.getPaperForUser(id, userId);
    if (!paper) return res.status(404).json({ message: "Paper not found" });
    const summary = await storage.getSummaryByPaperId(id);
    res.json({ ...paper, summary });
  });

  app.post("/api/papers", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).claims.sub;
      const input = createPaperInputSchema.parse(req.body);
      if (process.env.STORAGE_PROVIDER === "vercel_blob" || process.env.VERCEL === "1") {
        const prefix = getUserStoragePrefix(userId);
        if (!input.filePath.startsWith(prefix) || input.filePath.split("/").includes("..")) {
          return res.status(403).json({ message: "This uploaded PDF does not belong to your account." });
        }
      }
      
      const existing = await storage.getPaperByFilePathForUser(input.filePath, userId);
      if (existing) return res.status(200).json(existing);
      const permit = await reserveUsage((req.user as any).claims, "assessment");
      const paper = await storage.createPaper({
        userId,
        title: input.title,
        fileUrl: input.fileUrl,
        filePath: input.filePath,
        processingStatus: "processing",
      });
      
      // Trigger analysis (which will also extract metadata)
      if (paper.id) {
        triggerAnalysis(paper.id, permit);
      }

      res.status(201).json(paper);
    } catch (err) {
      if (err instanceof UsageError) return res.status(429).json({ message: err.message });
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      console.error(err);
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete("/api/papers/:id", isAuthenticated, async (req, res) => {
    const id = parseInt(req.params.id);
    const userId = (req.user as any).claims.sub;
    await storage.deletePaper(id, userId);
    res.status(204).send();
  });

  app.post("/api/papers/:id/analyze", isAuthenticated, async (req, res) => {
    const id = parseInt(req.params.id);
    const userId = (req.user as any).claims.sub;
    const paper = await storage.getPaperForUser(id, userId);
    if (!paper) return res.status(404).json({ message: "Paper not found" });

    if (paper.processingStatus === "completed" || paper.processingStatus === "processing") return res.json({ message: "Analysis already exists or is processing" });
    try {
      const permit = await reserveUsage((req.user as any).claims, "assessment");
      const claim = await pool.query("update papers set processing_status='processing' where id=$1 and user_id=$2 and processing_status in ('pending','failed')", [id,userId]);
      if (!claim.rowCount) { await cancelBeforeInference(permit); return res.json({message:"Analysis already started"}); }
      triggerAnalysis(id, permit);
      res.json({ message: "Analysis started" });
    } catch (err) { res.status(err instanceof UsageError ? 429 : 503).json({message: err instanceof UsageError ? err.message : "Analysis unavailable"}); }
  });

  // News Feed API (public, no auth required for reading curated content)
  app.get("/api/news", async (req, res) => {
    try {
      const news = await storage.getNewsItems();
      res.json(news);
    } catch (err) {
      console.error("Error fetching news:", err);
      res.status(500).json({ message: "Failed to fetch news" });
    }
  });

  app.get("/api/news/last-refreshed", async (req, res) => {
    try {
      const lastRefreshed = await getLastFullRefresh();
      res.json({ lastRefreshed: lastRefreshed?.toISOString() || null });
    } catch (err) {
      console.error("Error getting last refreshed:", err);
      res.status(500).json({ message: "Failed to get last refreshed time" });
    }
  });

  app.get("/api/cron/refresh-feed", async (req, res) => {
    if (!process.env.CRON_SECRET) {
      return res.status(503).json({ error: "CRON_SECRET is not configured." });
    }
    if (!hasValidCronSecret(req.headers.authorization)) {
      return res.status(401).json({ error: "Unauthorized." });
    }

    try {
      const lastRefresh = await getLastFullRefresh();
      const twoWeeks = 14 * 24 * 60 * 60 * 1000;
      if (lastRefresh && Date.now() - lastRefresh.getTime() < twoWeeks) {
        return res.json({ success: true, skipped: true, lastRefreshed: lastRefresh.toISOString() });
      }

      const dedupeResult = await dedupeNewsItems();
      const feedResult = await refreshFeed();
      const citationsUpdated = await refreshCitations();
      await updateLastRefreshed();
      return res.json({
        success: true,
        added: feedResult.added,
        total: feedResult.total,
        duplicatesRemoved: dedupeResult.removed,
        citationsUpdated,
      });
    } catch (error) {
      console.error("Scheduled feed refresh failed:", error);
      return res.status(500).json({ error: "Scheduled feed refresh failed." });
    }
  });

  // Admin route to manually refresh the feed with new curated papers
  app.post("/api/admin/refresh-feed", isAuthenticated, requireAdmin, async (req, res) => {
    try {
      const dedupeResult = await dedupeNewsItems();
      const result = await refreshFeed();
      await updateLastRefreshed();
      res.json({ success: true, added: result.added, total: result.total, duplicatesRemoved: dedupeResult.removed });
    } catch (err) {
      console.error("Error refreshing feed:", err);
      res.status(500).json({ message: "Failed to refresh feed" });
    }
  });

  // Admin route to remove duplicate news items
  app.post("/api/admin/dedupe", isAuthenticated, requireAdmin, async (req, res) => {
    try {
      const result = await dedupeNewsItems();
      res.json({ success: true, removed: result.removed });
    } catch (err) {
      console.error("Error deduping news items:", err);
      res.status(500).json({ message: "Failed to dedupe news items" });
    }
  });

  // Admin route to validate all paper URLs
  app.post("/api/admin/validate-urls", isAuthenticated, requireAdmin, async (req, res) => {
    try {
      const news = await storage.getNewsItems();
      const results: { id: number; title: string; url: string; status: string; error?: string }[] = [];
      
      for (const item of news) {
        try {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 10000);
          
          const response = await fetch(item.url, {
            method: 'HEAD',
            signal: controller.signal,
            headers: { 'User-Agent': 'Mozilla/5.0 (compatible; PaperLens/1.0)' }
          });
          clearTimeout(timeout);
          
          if (response.ok) {
            results.push({ id: item.id, title: item.title, url: item.url, status: 'valid' });
          } else {
            results.push({ id: item.id, title: item.title, url: item.url, status: 'error', error: `HTTP ${response.status}` });
          }
        } catch (err: any) {
          // Try GET request as fallback (some servers block HEAD)
          try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 10000);
            
            const response = await fetch(item.url, {
              method: 'GET',
              signal: controller.signal,
              headers: { 'User-Agent': 'Mozilla/5.0 (compatible; PaperLens/1.0)' }
            });
            clearTimeout(timeout);
            
            if (response.ok) {
              results.push({ id: item.id, title: item.title, url: item.url, status: 'valid' });
            } else {
              results.push({ id: item.id, title: item.title, url: item.url, status: 'error', error: `HTTP ${response.status}` });
            }
          } catch (getErr: any) {
            results.push({ id: item.id, title: item.title, url: item.url, status: 'error', error: getErr.message || 'Network error' });
          }
        }
      }
      
      const valid = results.filter(r => r.status === 'valid').length;
      const invalid = results.filter(r => r.status === 'error');
      
      res.json({ 
        success: true, 
        total: results.length, 
        valid, 
        invalid: invalid.length,
        invalidUrls: invalid 
      });
    } catch (err) {
      console.error("Error validating URLs:", err);
      res.status(500).json({ message: "Failed to validate URLs" });
    }
  });

  // Admin route to run bulk analysis on pending news items
  app.post("/api/admin/bulk-analyze", isAuthenticated, requireAdmin, async (req, res) => {
    try {
      const news = await storage.getNewsItems();
      const pending = news.filter(n => n.analysisStatus === 'pending' || n.analysisStatus === 'failed');
      
      if (pending.length === 0) {
        return res.json({ success: true, message: "No pending items to analyze", analyzed: 0 });
      }
      
      // Start bulk analysis in background
      const batchSize = 5;
      let processed = 0;
      let failed = 0;
      
      console.log(`[Bulk Analyze] Starting analysis of ${pending.length} items...`);
      
      // Process in batches with delay between batches
      const task = (async () => {
        for (let i = 0; i < pending.length; i += batchSize) {
          const batch = pending.slice(i, i + batchSize);
          
          await Promise.all(batch.map(async (item) => {
            try {
              await runNewsAnalysis(item.id, await reserveUsage((req.user as any).claims, "assessment"));
              processed++;
              console.log(`[Bulk Analyze] Completed ${processed}/${pending.length}: ${item.title}`);
            } catch (err) {
              failed++;
              console.error(`[Bulk Analyze] Failed ${item.title}:`, err);
            }
          }));
          
          // Wait 2 seconds between batches to avoid rate limiting
          if (i + batchSize < pending.length) {
            await new Promise(resolve => setTimeout(resolve, 2000));
          }
        }
        
        console.log(`[Bulk Analyze] Complete. Processed: ${processed}, Failed: ${failed}`);
      })();
      scheduleBackground(task);
      
      res.json({ 
        success: true, 
        message: `Started analysis of ${pending.length} items in background`,
        pending: pending.length 
      });
    } catch (err) {
      console.error("Error starting bulk analysis:", err);
      res.status(500).json({ message: "Failed to start bulk analysis" });
    }
  });

  // Admin route to check analysis status
  app.get("/api/admin/analysis-status", isAuthenticated, requireAdmin, async (req, res) => {
    try {
      const news = await storage.getNewsItems();
      const statusCounts = news.reduce((acc, n) => {
        const status = n.analysisStatus || 'pending';
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      res.json({ 
        success: true, 
        total: news.length,
        statusCounts,
        pendingItems: news.filter(n => n.analysisStatus === 'pending').map(n => ({ id: n.id, title: n.title })),
        failedItems: news.filter(n => n.analysisStatus === 'failed').map(n => ({ id: n.id, title: n.title }))
      });
    } catch (err) {
      console.error("Error getting analysis status:", err);
      res.status(500).json({ message: "Failed to get analysis status" });
    }
  });

  // Admin route to refresh citations from Semantic Scholar
  app.post("/api/admin/refresh-citations", isAuthenticated, requireAdmin, async (req, res) => {
    try {
      const news = await storage.getNewsItems();
      // Only update papers that have never had citations fetched (null/undefined, not 0)
      const papersToUpdate = news
        .filter(n => n.citations === null || n.citations === undefined)
        .slice(0, 50)
        .map(n => ({ id: n.id, title: n.title }));
      
      if (papersToUpdate.length === 0) {
        return res.json({ success: true, message: "All papers already have citations checked", updated: 0 });
      }

      // Start background update
      const task = (async () => {
        try {
          console.log(`[Citations] Starting refresh for ${papersToUpdate.length} papers...`);
          const citationMap = await getCitationsForPapers(papersToUpdate);
          
          let updated = 0;
          let failed = 0;
          const entries = Array.from(citationMap.entries());
          for (let i = 0; i < entries.length; i++) {
            const [id, citations] = entries[i];
            try {
              await storage.updateNewsItemCitations(id, citations);
              updated++;
            } catch (err) {
              console.error(`[Citations] Failed to update paper ${id}:`, err);
              failed++;
            }
          }
          
          console.log(`[Citations] Complete. Updated: ${updated}, Failed: ${failed}`);
        } catch (err) {
          console.error("[Citations] Background task failed:", err);
        }
      })();
      scheduleBackground(task);

      res.json({ 
        success: true, 
        message: `Started citation refresh for ${papersToUpdate.length} papers in background`,
        papers: papersToUpdate.length 
      });
    } catch (err) {
      console.error("Error refreshing citations:", err);
      res.status(500).json({ message: "Failed to refresh citations" });
    }
  });

  // Get citation status
  app.get("/api/admin/citation-status", isAuthenticated, requireAdmin, async (req, res) => {
    try {
      const news = await storage.getNewsItems();
      const withCitations = news.filter(n => n.citations !== null && n.citations !== undefined && n.citations > 0);
      const withoutCitations = news.filter(n => n.citations === null || n.citations === undefined || n.citations === 0);
      
      res.json({ 
        success: true, 
        total: news.length,
        withCitations: withCitations.length,
        withoutCitations: withoutCitations.length,
        topCited: news
          .filter(n => n.citations)
          .sort((a, b) => (b.citations || 0) - (a.citations || 0))
          .slice(0, 10)
          .map(n => ({ id: n.id, title: n.title, citations: n.citations }))
      });
    } catch (err) {
      console.error("Error getting citation status:", err);
      res.status(500).json({ message: "Failed to get citation status" });
    }
  });

  app.get("/api/news/:slug", async (req, res) => {
    try {
      const { slug } = req.params;
      const item = await storage.getNewsItemBySlug(slug);
      if (!item) return res.status(404).json({ message: "News item not found" });
      res.json(item);
    } catch (err) {
      console.error("Error fetching news item:", err);
      res.status(500).json({ message: "Failed to fetch news item" });
    }
  });

  app.post("/api/news/:slug/analyze", isAuthenticated, async (req, res) => {
    const { slug } = req.params;
    const item = await storage.getNewsItemBySlug(slug);
    if (!item) return res.status(404).json({ message: "News item not found" });

    if (item.analysisStatus === "completed" || item.analysisStatus === "processing") return res.json({ message: "Analysis already exists or is processing" });
    try {
      const permit = await reserveUsage((req.user as any).claims, "assessment");
      const claim = await pool.query("update news_items set analysis_status='processing' where id=$1 and coalesce(analysis_status,'pending') in ('pending','failed')", [item.id]);
      if (!claim.rowCount) { await cancelBeforeInference(permit); return res.json({message:"Analysis already started"}); }
      triggerNewsAnalysis(item.id, permit);
      res.json({ message: "Analysis started" });
    } catch (err) { res.status(err instanceof UsageError ? 429 : 503).json({message: err instanceof UsageError ? err.message : "Analysis unavailable"}); }
  });

  return httpServer;
}

async function triggerNewsAnalysis(newsId: number, permit: Permit) {
  const task = (async () => {
    try {
      await storage.updateNewsItemAnalysis(newsId, { analysisStatus: "processing" });
      const item = await storage.getNewsItem(newsId);
      if (!item) return;

      const textToAnalyze = `
Title: ${item.title}
Authors: ${item.authors?.join(", ") || "Unknown"}
Company: ${item.company}
Venue: ${item.venue || "N/A"} ${item.year || ""}
Summary: ${item.summary || "No summary available"}
Tags: ${item.tags?.join(", ") || "None"}
      `.trim();

      console.log(`Analyzing news item ${newsId}: ${item.title}`);
      const completion = await complete({
        model: "gpt-5.1",
        messages: [
          { 
            role: "system", 
            content: `You are a senior recommendation systems architect writing for product managers and ML practitioners. Your audience understands business metrics but may need light explanations of technical concepts.

When explaining RecSys concepts, briefly define them in context:
- Two-tower retriever: a candidate generation system that separately encodes users and items into vectors, then uses fast approximate nearest neighbor search to find relevant items
- Reranker: the second-stage model that takes the ~1000 candidates from retrieval and scores them with richer features to pick the final ~50
- Embedding: a learned vector representation that captures the essence of a user/item in ~100-1000 numbers
- Cold start: the challenge of making good recommendations for new users or items with no history
- Contextual bandits: algorithms that learn which actions work best by exploring options while exploiting known good choices

Always respond with valid JSON. Focus on mechanism over marketing.` 
          },
          { 
            role: "user", 
            content: `Analyze this research paper for a product-minded reader. Go beyond restating the abstract.

Required JSON Structure:
{
    "plainEnglish": "**What Changed vs. Prior Approaches**\nExplain the core problem and what existing solutions looked like. What assumption did this paper challenge? What was the key insight that prior methods missed?\n\n**How the Method Works (System-Level)**\nWalk through the mechanism step-by-step. What new data, modeling choice, objective function, or inference step unlocks the improvement? Briefly explain any RecSys concepts you reference.\n\n**Why Simpler Methods Failed**\nWhat did teams try before this that didn't work as well, and why?",
    
    "technicalNovelty": "**The Core Mechanism**\n- What specific architectural or algorithmic change drives the improvement\n- What data or signals does this use that weren't used before\n- What computational or system-level innovations enable this\n\n**Assumptions Challenged**\n- What conventional wisdom did this paper push back on\n- What tradeoffs does this approach accept that others avoided",
    
    "businessImpact": "**Where This Applies**\nWhich products/systems benefit: feeds, search, ads, cold-start, content understanding? Be specific about use cases.\n\n**Expected Metrics**\nWhat metrics would likely improve (CTR, watch time, conversion, latency, coverage)? By roughly how much based on reported results?\n\n**Real Tradeoffs & Costs**\n- Data requirements: what training data or features are needed\n- Infrastructure complexity: distributed training, serving latency, memory costs\n- Experimentation risk: how hard to A/B test, potential for negative externalities\n- When NOT to use this: scenarios where simpler approaches would be just as good"
}

Paper Information:
${textToAnalyze}` 
          }
        ],
        response_format: { type: "json_object" },
      }, permit);

      const rawContent = completion.choices[0].message.content || "{}";
      let result: { plainEnglish?: string; technicalNovelty?: string; businessImpact?: string } = {};
      
      let parseSuccess = true;
      try {
        result = JSON.parse(rawContent);
        if (!result.plainEnglish || !result.technicalNovelty || !result.businessImpact) {
          parseSuccess = false;
        }
      } catch (parseErr) {
        console.error("Failed to parse Claude JSON response:", parseErr);
        parseSuccess = false;
      }

      const sanitize = (text: unknown) => {
        if (!text) return "Analysis not available";
        if (typeof text !== 'string') {
          if (Array.isArray(text)) {
            return text.map(item => String(item).replace(/<[^>]*>/g, '').trim()).join('\n\n');
          }
          return String(text).replace(/<[^>]*>/g, '').trim();
        }
        return text.replace(/<[^>]*>/g, '').trim();
      };

      if (!parseSuccess) {
        console.log("News analysis parse failed for:", item.title);
        await storage.updateNewsItemAnalysis(newsId, {
          analysisStatus: "failed",
          plainEnglish: "Analysis parsing failed. Please try again."
        });
        return;
      }

      console.log("News analysis complete for:", item.title);

      await storage.updateNewsItemAnalysis(newsId, {
        analysisStatus: "completed",
        plainEnglish: sanitize(result.plainEnglish),
        technicalNovelty: sanitize(result.technicalNovelty),
        businessImpact: sanitize(result.businessImpact),
      });
    } catch (err) {
      console.error("News analysis error:", err);
      try {
        await storage.updateNewsItemAnalysis(newsId, { 
          analysisStatus: "failed",
          plainEnglish: "Analysis failed. Please try again."
        });
      } catch (updateErr) {
        console.error("Failed to update news item status:", updateErr);
      }
    }
  })();
  scheduleBackground(task);
}

// Synchronous version for bulk processing
async function runNewsAnalysis(newsId: number, permit: Permit): Promise<void> {
  await storage.updateNewsItemAnalysis(newsId, { analysisStatus: "processing" });
  const item = await storage.getNewsItem(newsId);
  if (!item) throw new Error("News item not found");

  const textToAnalyze = `
Title: ${item.title}
Authors: ${item.authors?.join(", ") || "Unknown"}
Company: ${item.company}
Venue: ${item.venue || "N/A"} ${item.year || ""}
Summary: ${item.summary || "No summary available"}
Tags: ${item.tags?.join(", ") || "None"}
  `.trim();

  const completion = await complete({
    model: "gpt-5.1",
    messages: [
      { 
        role: "system", 
        content: `You are a senior recommendation systems architect writing for product managers and ML practitioners. Your audience understands business metrics but may need light explanations of technical concepts.

When explaining RecSys concepts, briefly define them in context:
- Two-tower retriever: a candidate generation system that separately encodes users and items into vectors, then uses fast approximate nearest neighbor search to find relevant items
- Reranker: the second-stage model that takes the ~1000 candidates from retrieval and scores them with richer features to pick the final ~50
- Embedding: a learned vector representation that captures the essence of a user/item in ~100-1000 numbers
- Cold start: the challenge of making good recommendations for new users or items with no history
- Contextual bandits: algorithms that learn which actions work best by exploring options while exploiting known good choices

Always respond with valid JSON. Focus on mechanism over marketing.` 
      },
      { 
        role: "user", 
        content: `Analyze this research paper for a product-minded reader. Go beyond restating the abstract.

Required JSON Structure:
{
    "plainEnglish": "**What Changed vs. Prior Approaches**\nExplain the core problem and what existing solutions looked like. What assumption did this paper challenge? What was the key insight that prior methods missed?\n\n**How the Method Works (System-Level)**\nWalk through the mechanism step-by-step. What new data, modeling choice, objective function, or inference step unlocks the improvement? Briefly explain any RecSys concepts you reference.\n\n**Why Simpler Methods Failed**\nWhat did teams try before this that didn't work as well, and why?",
    
    "technicalNovelty": "**The Core Mechanism**\n- What specific architectural or algorithmic change drives the improvement\n- What data or signals does this use that weren't used before\n- What computational or system-level innovations enable this\n\n**Assumptions Challenged**\n- What conventional wisdom did this paper push back on\n- What tradeoffs does this approach accept that others avoided",
    
    "businessImpact": "**Where This Applies**\nWhich products/systems benefit: feeds, search, ads, cold-start, content understanding? Be specific about use cases.\n\n**Expected Metrics**\nWhat metrics would likely improve (CTR, watch time, conversion, latency, coverage)? By roughly how much based on reported results?\n\n**Real Tradeoffs & Costs**\n- Data requirements: what training data or features are needed\n- Infrastructure complexity: distributed training, serving latency, memory costs\n- Experimentation risk: how hard to A/B test, potential for negative externalities\n- When NOT to use this: scenarios where simpler approaches would be just as good"
}

Paper Information:
${textToAnalyze}` 
      }
    ],
    response_format: { type: "json_object" },
  }, permit);

  const rawContent = completion.choices[0].message.content || "{}";
  let result: { plainEnglish?: string; technicalNovelty?: string; businessImpact?: string } = {};
  
  try {
    result = JSON.parse(rawContent);
    if (!result.plainEnglish || !result.technicalNovelty || !result.businessImpact) {
      throw new Error("Missing required fields in response");
    }
  } catch (parseErr) {
    await storage.updateNewsItemAnalysis(newsId, {
      analysisStatus: "failed",
      plainEnglish: "Analysis parsing failed. Please try again."
    });
    throw parseErr;
  }

  const sanitize = (text: unknown) => {
    if (!text) return "Analysis not available";
    if (typeof text !== 'string') {
      if (Array.isArray(text)) {
        return text.map(item => String(item).replace(/<[^>]*>/g, '').trim()).join('\n\n');
      }
      return String(text).replace(/<[^>]*>/g, '').trim();
    }
    return text.replace(/<[^>]*>/g, '').trim();
  };

  await storage.updateNewsItemAnalysis(newsId, {
    analysisStatus: "completed",
    plainEnglish: sanitize(result.plainEnglish),
    technicalNovelty: sanitize(result.technicalNovelty),
    businessImpact: sanitize(result.businessImpact),
  });
}

async function readPdfBuffer(filePath: string): Promise<Buffer> {
  if (process.env.STORAGE_PROVIDER === "vercel_blob" || process.env.VERCEL === "1") {
    const blob = await getPrivateBlobStream(filePath);
    if (!blob) {
      throw new Error(`Private blob not found: ${filePath}`);
    }
    const chunks: Buffer[] = [];
    for await (const chunk of blob.stream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
  }

  const objectStorage = new ObjectStorageService();
  const objectFile = await objectStorage.getObjectEntityFile(filePath);
  const [buffer] = await objectFile.download();
  return buffer;
}

async function triggerAnalysis(paperId: number, permit: Permit) {
  const task = (async () => {
    try {
      await storage.updatePaperStatus(paperId, "processing");
      const paper = await storage.getPaper(paperId);
      if (!paper) return;

      let textToAnalyze = "";

      try {
        if (paper.filePath) {
          console.log(`Downloading PDF from ${paper.filePath}...`);
          const buffer = await readPdfBuffer(paper.filePath);
          console.log(`PDF downloaded, size: ${buffer.length}, parsing...`);
          
          // Lazy initialization isolates native PDF dependencies from auth/health routes.
          await import("@napi-rs/canvas");
          await import("pdf-parse/worker");
          const { PDFParse } = await import("pdf-parse");
          const parser = new PDFParse({ data: buffer });
          const result = await parser.getText().finally(() => parser.destroy());
          
          // Limit text length to avoid context limits
          textToAnalyze = result.text.slice(0, 50000); 
          console.log(`PDF parsed, extracted ${textToAnalyze.length} chars.`);
        } else {
          console.log("No filePath found, using abstract.");
          textToAnalyze = paper.abstract || "";
        }
      } catch (err) {
        console.error("Error processing PDF:", err);
        throw new Error("Unable to read PDF");
      }

      if (!textToAnalyze || textToAnalyze.length < 50) {
        throw new Error("No sufficient text available for analysis");
      }

      console.log("Sending to AI for analysis and metadata extraction...");
      const completion = await complete({
        model: "gpt-5.1",
        messages: [
          { 
            role: "system", 
            content: "You are a senior research analyst specialized in machine learning and software engineering research. Analyze research papers and extract metadata." 
          },
          { 
            role: "user", 
            content: `Analyze the following research paper text. Extract metadata AND provide analysis.
            
Required JSON Structure:
{
    "metadata": {
        "title": "The exact title of the paper",
        "authors": ["Author 1", "Author 2", ...],
        "company": "The primary company affiliation of the authors. Use specific company names like Google, Meta, Netflix, Alibaba, Microsoft, Amazon, Spotify, Pinterest, LinkedIn, ByteDance, Apple, Airbnb, Uber, Twitter/X, etc. If authors are from MULTIPLE different companies or a mix of company and university, use 'Multiple Contributors'. Only use 'Academic' if ALL authors are PURELY from universities with no industry affiliation.",
        "category": "Classify into exactly ONE of these categories: Recommendation Systems, ML Infrastructure, LLM & Agents, Computer Vision, NLP & Text, Search & Retrieval, Ads & Ranking, Data Engineering, ML Ops & Monitoring, Personalization, Embeddings & Representations, Reinforcement Learning, Graph ML, Time Series, Fraud & Trust, Other",
        "venue": "Conference or journal name (e.g., RecSys 2024, SIGIR 2023, arXiv)",
        "year": 2024,
        "abstract": "A brief abstract if found (first 500 chars max)"
    },
    "analysis": {
        "plainEnglish": "A clear, accessible summary of what the paper does, why it matters, and how it works (2-3 paragraphs)",
        "technicalNovelty": "Bulleted breakdown of the specific technical contributions, architectural innovations, or algorithmic improvements",
        "businessImpact": "Analysis of potential industry applications, ROI, or strategic value for a tech company",
        "verdict": "Yes" | "Maybe" | "No",
        "verdictReason": "A concise justification for the verdict based on novelty and impact"
    }
}

Paper Text:
${textToAnalyze}` 
          }
        ],
        response_format: { type: "json_object" },
      }, permit);

      const result = JSON.parse(completion.choices[0].message.content || "{}");
      console.log("Analysis complete:", result.analysis?.verdict);

      if (!result.analysis?.plainEnglish || !result.analysis?.technicalNovelty || !result.analysis?.businessImpact) throw new Error("Incomplete analysis response");
      // Update paper metadata
      if (result.metadata) {
        const metadata = result.metadata;
        await storage.updatePaperMetadata(paperId, {
          title: metadata.title || paper.title,
          authors: metadata.authors || null,
          venue: metadata.venue || null,
          year: metadata.year || null,
          abstract: metadata.abstract || null,
          category: metadata.category || "Other",
        });
      }

      // Save analysis summary
      const analysis = result.analysis || {};
      const summary = await storage.createSummary({
        paperId: paperId,
        plainEnglish: analysis.plainEnglish || "Failed to generate summary",
        technicalNovelty: analysis.technicalNovelty || "Failed to generate novelty analysis",
        businessImpact: analysis.businessImpact || "Failed to generate impact analysis",
        verdict: analysis.verdict || "Maybe",
        verdictReason: analysis.verdictReason || "Analysis incomplete",
      });
      
      // Promote paper to public news feed (if not a duplicate) BEFORE marking as completed
      // so the feedSlug is available when client stops polling
      const extractedCompany = result.metadata?.company || "Academic";
      const extractedCategory = result.metadata?.category || "Other";
      console.log(`[Promotion] Starting promotion for paper ID ${paperId}, company: ${extractedCompany}, category: ${extractedCategory}...`);
      const paperForPromotion = await storage.getPaper(paperId);
      console.log(`[Promotion] Retrieved paper: ${paperForPromotion?.title || 'NOT FOUND'}`);
      if (paperForPromotion && summary && process.env.VERCEL !== "1" && process.env.AUTH_PROVIDER !== "clerk") {
        console.log(`[Promotion] Calling promotePaperToFeed with title: ${paperForPromotion.title}`);
        const promotionResult = await promotePaperToFeed(paperForPromotion, summary, extractedCompany, extractedCategory);
        if (promotionResult.success && promotionResult.slug) {
          console.log(`[Promotion] SUCCESS: Paper promoted to feed: /news/${promotionResult.slug}`);
          await storage.updatePaperFeedSlug(paperId, promotionResult.slug);
        } else if (promotionResult.error) {
          console.log(`[Promotion] SKIPPED: ${promotionResult.error}`);
        }
      } else {
        console.log(`[Promotion] FAILED: paperForPromotion=${!!paperForPromotion}, summary=${!!summary}`);
      }
      
      await storage.updatePaperStatus(paperId, "completed");
    } catch (e) {
      console.error("Analysis failed:", e);
      await storage.updatePaperStatus(paperId, "failed");
    }
  })();
  scheduleBackground(task);
}
