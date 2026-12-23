import { db } from "./db";
import { newsItems, feedMetadata, type Paper, type Summary } from "@shared/schema";
import { eq } from "drizzle-orm";
import { curatedPapers } from "./curated-papers";
import { getCitationsForPapers, getCitationCount } from "./semantic-scholar";
import { storage } from "./storage";

export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .substring(0, 80);
}

export function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]/gi, "");
}

const companyScoreTiers: Record<string, { min: number; max: number }> = {
  Meta: { min: 90, max: 98 },
  Google: { min: 90, max: 98 },
  YouTube: { min: 90, max: 98 },
  Netflix: { min: 90, max: 98 },
  Amazon: { min: 90, max: 98 },
  Instagram: { min: 90, max: 98 },
  ByteDance: { min: 80, max: 89 },
  Alibaba: { min: 80, max: 89 },
  Kuaishou: { min: 80, max: 89 },
  Pinterest: { min: 70, max: 79 },
  Spotify: { min: 70, max: 79 },
  LinkedIn: { min: 70, max: 79 },
};

function getScoreForCompany(company: string): number {
  const tier = companyScoreTiers[company];
  if (!tier) return 75;
  return Math.floor(tier.min + (tier.max - tier.min) * 0.6);
}

export async function refreshFeed(): Promise<{ added: number; total: number }> {
  const existing = await db.select().from(newsItems);
  const existingSlugs = new Set(existing.map((item) => item.slug));
  const existingNormalizedTitles = new Set(existing.map((item) => normalizeTitle(item.title)));
  
  const seenInBatch = new Set<string>();
  
  const newItems = curatedPapers
    .filter((paper) => {
      const slug = generateSlug(paper.title);
      const normalized = normalizeTitle(paper.title);
      
      if (existingSlugs.has(slug) || existingNormalizedTitles.has(normalized)) {
        return false;
      }
      
      if (seenInBatch.has(normalized)) {
        return false;
      }
      seenInBatch.add(normalized);
      
      return true;
    })
    .map((paper) => ({
      slug: generateSlug(paper.title),
      title: paper.title,
      summary: paper.summary || null,
      authors: paper.authors || null,
      company: paper.company,
      sourceType: paper.sourceType,
      category: paper.category || "Other",
      venue: paper.venue || null,
      year: paper.year || null,
      url: paper.url,
      tags: paper.tags || null,
      publishedAt: paper.publishedAt ? new Date(paper.publishedAt) : null,
      businessImpactScore: getScoreForCompany(paper.company),
    }));

  if (newItems.length > 0) {
    await storage.bulkCreateNewsItems(newItems);
  }

  const allItems = await db.select().from(newsItems);
  for (const item of allItems) {
    if (!item.businessImpactScore) {
      await db.update(newsItems)
        .set({ businessImpactScore: getScoreForCompany(item.company) })
        .where(eq(newsItems.id, item.id));
    }
  }

  return { added: newItems.length, total: allItems.length };
}

export async function dedupeNewsItems(): Promise<{ removed: number }> {
  const existing = await db.select().from(newsItems).orderBy(newsItems.id);
  const seenNormalized = new Map<string, number>();
  const duplicateIds: number[] = [];
  
  for (const item of existing) {
    const normalized = normalizeTitle(item.title);
    if (seenNormalized.has(normalized)) {
      duplicateIds.push(item.id);
    } else {
      seenNormalized.set(normalized, item.id);
    }
  }
  
  if (duplicateIds.length > 0) {
    for (const id of duplicateIds) {
      await db.delete(newsItems).where(eq(newsItems.id, id));
    }
    console.log(`Removed ${duplicateIds.length} duplicate news items (preserved older entries)`);
  }
  
  return { removed: duplicateIds.length };
}

export async function syncPublishedDates(): Promise<{ updated: number }> {
  const existing = await db.select().from(newsItems);

  const curatedLookup = new Map<string, Date>();
  for (const paper of curatedPapers) {
    if (paper.publishedAt) {
      curatedLookup.set(normalizeTitle(paper.title), new Date(paper.publishedAt));
    }
  }

  let updated = 0;
  for (const item of existing) {
    const normalized = normalizeTitle(item.title);
    const sourceDate = curatedLookup.get(normalized);
    if (!sourceDate) continue;

    const dbDate = item.publishedAt ? new Date(item.publishedAt).getTime() : null;
    if (dbDate !== sourceDate.getTime()) {
      await db.update(newsItems)
        .set({ publishedAt: sourceDate })
        .where(eq(newsItems.id, item.id));
      updated++;
    }
  }

  if (updated > 0) {
    console.log(`Synced published dates for ${updated} news items from source.`);
  }

  return { updated };
}

export async function syncCategories(): Promise<{ updated: number }> {
  const existing = await db.select().from(newsItems);
  
  // Build a lookup from normalized title to curated paper category and tags
  const curatedLookup = new Map<string, { category: string; tags: string[] }>();
  for (const paper of curatedPapers) {
    const normalized = normalizeTitle(paper.title);
    curatedLookup.set(normalized, {
      category: paper.category || "Other",
      tags: paper.tags || [],
    });
  }
  
  let updated = 0;
  for (const item of existing) {
    const normalized = normalizeTitle(item.title);
    const curated = curatedLookup.get(normalized);
    
    if (curated) {
      const needsUpdate = item.category !== curated.category || 
        JSON.stringify(item.tags || []) !== JSON.stringify(curated.tags);
      
      if (needsUpdate) {
        await db.update(newsItems)
          .set({ 
            category: curated.category,
            tags: curated.tags.length > 0 ? curated.tags : null,
          })
          .where(eq(newsItems.id, item.id));
        updated++;
      }
    }
  }
  
  if (updated > 0) {
    console.log(`Updated categories/tags for ${updated} news items to match curated papers.`);
  }
  
  return { updated };
}

export async function refreshCitations(): Promise<number> {
  const items = await db.select().from(newsItems);
  const papersToUpdate = items.map((item) => ({ id: item.id, title: item.title }));
  
  const citations = await getCitationsForPapers(papersToUpdate);
  
  let updated = 0;
  for (const [id, count] of Array.from(citations.entries())) {
    try {
      await storage.updateNewsItemCitations(id, count);
      updated++;
    } catch (error) {
      console.error(`Failed to update citations for item ${id}:`, error);
    }
  }
  
  return updated;
}

export async function updateLastRefreshed(): Promise<void> {
  const now = new Date();
  await db.insert(feedMetadata)
    .values({ key: "lastFullRefresh", value: now.toISOString(), updatedAt: now })
    .onConflictDoUpdate({
      target: feedMetadata.key,
      set: { value: now.toISOString(), updatedAt: now }
    });
}

export async function getLastFullRefresh(): Promise<Date | null> {
  const [row] = await db.select().from(feedMetadata).where(eq(feedMetadata.key, "lastFullRefresh"));
  if (!row?.value) return null;
  return new Date(row.value);
}

export async function checkDuplicatePaper(title: string, url?: string): Promise<boolean> {
  const duplicate = await storage.findDuplicateNewsItem(title, url);
  return !!duplicate;
}

export async function promotePaperToFeed(
  paper: Paper,
  summary: Summary,
  company: string = "Academic",
  category: string = "Other"
): Promise<{ success: boolean; newsItemId?: number; slug?: string; error?: string }> {
  try {
    const isDuplicate = await checkDuplicatePaper(paper.title, paper.fileUrl);
    if (isDuplicate) {
      console.log(`Paper "${paper.title}" already exists in feed, skipping promotion`);
      return { success: false, error: "Paper already exists in feed" };
    }

    const slug = generateSlug(paper.title);
    
    const existingSlug = await storage.getNewsItemBySlug(slug);
    if (existingSlug) {
      console.log(`Slug "${slug}" already exists, skipping promotion`);
      return { success: false, error: "Paper with similar title already exists" };
    }

    let citations: number | null = null;
    try {
      citations = await getCitationCount(paper.title);
    } catch (err) {
      console.log("Could not fetch citations for promoted paper");
    }

    const newsItem = await storage.createNewsItem({
      slug,
      title: paper.title,
      summary: summary.plainEnglish?.substring(0, 500) || null,
      authors: paper.authors || null,
      company: company,
      sourceType: "community",
      category: category,
      venue: paper.venue || null,
      year: paper.year || null,
      url: paper.fileUrl,
      tags: null,
      publishedAt: paper.createdAt,
      analysisStatus: "completed",
      plainEnglish: summary.plainEnglish || null,
      technicalNovelty: summary.technicalNovelty || null,
      businessImpact: summary.businessImpact || null,
      businessImpactScore: 65,
      citations: citations || null,
    });

    console.log(`Promoted paper "${paper.title}" to feed with slug: ${slug}, company: ${company}, category: ${category}`);
    return { success: true, newsItemId: newsItem.id, slug };
  } catch (error) {
    console.error("Failed to promote paper to feed:", error);
    return { success: false, error: String(error) };
  }
}

export async function runFullRefresh(): Promise<void> {
  console.log("[Refresh] Starting full refresh (feed + citations)...");
  
  try {
    const feedResult = await refreshFeed();
    console.log(`[Refresh] Feed: ${feedResult.added} new, ${feedResult.total} total`);
    
    const citationsUpdated = await refreshCitations();
    console.log(`[Refresh] Citations: ${citationsUpdated} updated`);
    
    await updateLastRefreshed();
    console.log("[Refresh] Complete.");
  } catch (error) {
    console.error("[Refresh] Error:", error);
  }
}

export async function seedNewsIfEmpty(): Promise<void> {
  try {
    const existing = await db.select().from(newsItems);
    
    if (existing.length === 0) {
      console.log("News feed empty, seeding with curated papers...");
      await db.insert(newsItems).values(curatedPapers);
      await updateLastRefreshed();
      console.log(`Seeded ${curatedPapers.length} news items.`);
      return;
    }
    
    console.log(`News feed already has ${existing.length} items.`);
    
    // Always sync on startup (for both dev and prod)
    const dedupeResult = await dedupeNewsItems();
    if (dedupeResult.removed > 0) {
      console.log(`Removed ${dedupeResult.removed} duplicates on startup.`);
    }
    
    // Sync published dates from curated papers to existing items
    const datesResult = await syncPublishedDates();
    if (datesResult.updated > 0) {
      console.log(`Synced published dates for ${datesResult.updated} papers on startup.`);
    }

    // Sync categories and tags from curated papers to existing items
    const categoryResult = await syncCategories();
    if (categoryResult.updated > 0) {
      console.log(`Updated ${categoryResult.updated} paper categories on startup.`);
    }
    
    const syncResult = await refreshFeed();
    if (syncResult.added > 0) {
      console.log(`Synced ${syncResult.added} new curated papers on startup.`);
    }
    
    await updateLastRefreshed();
    
    const allItems = await db.select().from(newsItems);
    const itemsWithoutScore = allItems.filter(item => item.businessImpactScore === null);
    if (itemsWithoutScore.length > 0) {
      console.log(`Updating ${itemsWithoutScore.length} items with missing businessImpactScore...`);
      for (const item of itemsWithoutScore) {
        const score = getScoreForCompany(item.company);
        await db.update(newsItems)
          .set({ businessImpactScore: score })
          .where(eq(newsItems.id, item.id));
      }
      console.log(`Updated ${itemsWithoutScore.length} items with businessImpactScore.`);
    }
  } catch (err) {
    console.error("Auto-seed error:", err);
  }
}
