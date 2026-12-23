import { db } from "./db";
import { papers, summaries, tags, newsItems, feedMetadata, type Paper, type InsertPaper, type Summary, type Tag, type NewsItem, type InsertNewsItem } from "@shared/schema";
import { and, eq, desc, ilike } from "drizzle-orm";
import { authStorage } from "./replit_integrations/auth/storage";
import { generateSlug } from "./auto-seed"; 

export interface IStorage {
  // Papers
  createPaper(paper: InsertPaper): Promise<Paper>;
  getPaper(id: number): Promise<Paper | undefined>;
  getPaperForUser(id: number, userId: string): Promise<Paper | undefined>;
  getPaperByFilePathForUser(filePath: string, userId: string): Promise<Paper | undefined>;
  getPapers(userId: string): Promise<Paper[]>;
  deletePaper(id: number, userId: string): Promise<void>;
  updatePaperStatus(id: number, status: string): Promise<Paper>;
  updatePaperMetadata(id: number, metadata: { title?: string; authors?: string[] | null; venue?: string | null; year?: number | null; abstract?: string | null; category?: string | null }): Promise<Paper>;
  updatePaperFeedSlug(id: number, feedSlug: string): Promise<Paper>;

  // Summaries
  createSummary(summary: typeof summaries.$inferInsert): Promise<Summary>;
  getSummaryByPaperId(paperId: number): Promise<Summary | undefined>;

  // Tags
  addTag(tag: typeof tags.$inferInsert): Promise<Tag>;
  getTagsByPaperId(paperId: number): Promise<Tag[]>;

  // News Feed
  getNewsItems(): Promise<NewsItem[]>;
  getNewsItem(id: number): Promise<NewsItem | undefined>;
  getNewsItemBySlug(slug: string): Promise<NewsItem | undefined>;
  findDuplicateNewsItem(title: string, url?: string): Promise<NewsItem | undefined>;
  createNewsItem(item: InsertNewsItem): Promise<NewsItem>;
  bulkCreateNewsItems(items: InsertNewsItem[]): Promise<NewsItem[]>;
  updateNewsItemAnalysis(id: number, analysis: { analysisStatus?: string; plainEnglish?: string; technicalNovelty?: string; businessImpact?: string }): Promise<NewsItem>;
  updateNewsItemCitations(id: number, citations: number): Promise<NewsItem>;
  
  // Feed Metadata
  getFeedLastRefreshed(): Promise<Date | null>;
  setFeedLastRefreshed(date: Date): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async createPaper(paper: InsertPaper): Promise<Paper> {
    const [newPaper] = await db.insert(papers).values(paper).returning();
    return newPaper;
  }

  async getPaper(id: number): Promise<Paper | undefined> {
    const [paper] = await db.select().from(papers).where(eq(papers.id, id));
    return paper;
  }

  async getPaperForUser(id: number, userId: string): Promise<Paper | undefined> {
    const [paper] = await db.select().from(papers)
      .where(and(eq(papers.id, id), eq(papers.userId, userId)));
    return paper;
  }

  async getPaperByFilePathForUser(filePath: string, userId: string): Promise<Paper | undefined> {
    const [paper] = await db.select().from(papers)
      .where(and(eq(papers.filePath, filePath), eq(papers.userId, userId)));
    return paper;
  }

  async getPapers(userId: string): Promise<Paper[]> {
    return db.select().from(papers).where(eq(papers.userId, userId)).orderBy(desc(papers.createdAt));
  }

  async deletePaper(id: number, userId: string): Promise<void> {
    // Delete related records first (foreign key constraints)
    const paper = await this.getPaperForUser(id, userId);
    if (!paper) return;
    await db.delete(summaries).where(eq(summaries.paperId, id));
    await db.delete(tags).where(eq(tags.paperId, id));
    await db.delete(papers).where(and(eq(papers.id, id), eq(papers.userId, userId)));
  }

  async updatePaperStatus(id: number, status: string): Promise<Paper> {
    const [updated] = await db.update(papers)
      .set({ processingStatus: status })
      .where(eq(papers.id, id))
      .returning();
    return updated;
  }

  async updatePaperMetadata(id: number, metadata: { title?: string; authors?: string[] | null; venue?: string | null; year?: number | null; abstract?: string | null; category?: string | null }): Promise<Paper> {
    const [updated] = await db.update(papers)
      .set(metadata)
      .where(eq(papers.id, id))
      .returning();
    return updated;
  }

  async updatePaperFeedSlug(id: number, feedSlug: string): Promise<Paper> {
    const [updated] = await db.update(papers)
      .set({ feedSlug })
      .where(eq(papers.id, id))
      .returning();
    return updated;
  }

  async createSummary(summary: typeof summaries.$inferInsert): Promise<Summary> {
    const [newSummary] = await db.insert(summaries).values(summary).returning();
    return newSummary;
  }

  async getSummaryByPaperId(paperId: number): Promise<Summary | undefined> {
    const [summary] = await db.select().from(summaries).where(eq(summaries.paperId, paperId));
    return summary;
  }

  async addTag(tag: typeof tags.$inferInsert): Promise<Tag> {
    const [newTag] = await db.insert(tags).values(tag).returning();
    return newTag;
  }

  async getTagsByPaperId(paperId: number): Promise<Tag[]> {
    return db.select().from(tags).where(eq(tags.paperId, paperId));
  }

  async getNewsItems(): Promise<NewsItem[]> {
    return db.select().from(newsItems).orderBy(desc(newsItems.publishedAt));
  }

  async createNewsItem(item: InsertNewsItem): Promise<NewsItem> {
    const [newItem] = await db.insert(newsItems).values(item).returning();
    return newItem;
  }

  async bulkCreateNewsItems(items: InsertNewsItem[]): Promise<NewsItem[]> {
    if (items.length === 0) return [];
    return db.insert(newsItems).values(items).returning();
  }

  async getNewsItem(id: number): Promise<NewsItem | undefined> {
    const [item] = await db.select().from(newsItems).where(eq(newsItems.id, id));
    return item;
  }

  async getNewsItemBySlug(slug: string): Promise<NewsItem | undefined> {
    const [item] = await db.select().from(newsItems).where(eq(newsItems.slug, slug));
    return item;
  }

  async findDuplicateNewsItem(title: string, url?: string): Promise<NewsItem | undefined> {
    if (url) {
      const [byUrl] = await db.select().from(newsItems).where(eq(newsItems.url, url));
      if (byUrl) return byUrl;
    }
    
    const slug = generateSlug(title);
    
    const [bySlug] = await db.select().from(newsItems).where(eq(newsItems.slug, slug));
    if (bySlug) return bySlug;
    
    const [byExactTitle] = await db.select().from(newsItems).where(ilike(newsItems.title, title.trim()));
    if (byExactTitle) return byExactTitle;
    
    const normalized = title.toLowerCase().replace(/[^a-z0-9]/gi, "");
    const allItems = await db.select().from(newsItems);
    const match = allItems.find(item => 
      item.title.toLowerCase().replace(/[^a-z0-9]/gi, "") === normalized
    );
    if (match) return match;
    
    return undefined;
  }

  async updateNewsItemAnalysis(id: number, analysis: { analysisStatus?: string; plainEnglish?: string; technicalNovelty?: string; businessImpact?: string }): Promise<NewsItem> {
    const [updated] = await db.update(newsItems)
      .set(analysis)
      .where(eq(newsItems.id, id))
      .returning();
    return updated;
  }

  async updateNewsItemCitations(id: number, citations: number): Promise<NewsItem> {
    const [updated] = await db.update(newsItems)
      .set({ citations })
      .where(eq(newsItems.id, id))
      .returning();
    return updated;
  }

  async getFeedLastRefreshed(): Promise<Date | null> {
    const [row] = await db.select().from(feedMetadata).where(eq(feedMetadata.key, "lastRefreshed"));
    if (!row?.value) return null;
    return new Date(row.value);
  }

  async setFeedLastRefreshed(date: Date): Promise<void> {
    await db.insert(feedMetadata)
      .values({ key: "lastRefreshed", value: date.toISOString(), updatedAt: date })
      .onConflictDoUpdate({
        target: feedMetadata.key,
        set: { value: date.toISOString(), updatedAt: date }
      });
  }
}

export const storage = new DatabaseStorage();
