export * from "./models/auth";
export * from "./models/chat";

import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";

// Research paper categories/topics taxonomy
export const PAPER_CATEGORIES = [
  "Recommendation Systems",
  "ML Infrastructure",
  "LLM & Agents",
  "Computer Vision",
  "NLP & Text",
  "Search & Retrieval",
  "Ads & Ranking",
  "Data Engineering",
  "ML Ops & Monitoring",
  "Personalization",
  "Embeddings & Representations",
  "Reinforcement Learning",
  "Graph ML",
  "Time Series",
  "Fraud & Trust",
  "Other",
] as const;

export type PaperCategory = typeof PAPER_CATEGORIES[number];

export const papers = pgTable("papers", {
  id: serial("id").primaryKey(),
  userId: text("user_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  authors: text("authors").array(),
  abstract: text("abstract"),
  venue: text("venue"),
  year: integer("year"),
  category: text("category").default("Other"),
  fileUrl: text("file_url").notNull(),
  filePath: text("file_path").notNull(),
  processingStatus: text("processing_status").default("pending").notNull(),
  feedSlug: text("feed_slug"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const summaries = pgTable("summaries", {
  id: serial("id").primaryKey(),
  paperId: integer("paper_id").references(() => papers.id).notNull(),
  plainEnglish: text("plain_english"),
  technicalNovelty: text("technical_novelty"),
  businessImpact: text("business_impact"),
  verdict: text("verdict"), // 'Yes', 'Maybe', 'No'
  verdictReason: text("verdict_reason"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const tags = pgTable("tags", {
  id: serial("id").primaryKey(),
  paperId: integer("paper_id").references(() => papers.id).notNull(),
  name: text("name").notNull(),
});

export const insertPaperSchema = createInsertSchema(papers).omit({ id: true, createdAt: true }).extend({
  authors: z.array(z.string()).optional().nullable(),
  abstract: z.string().optional().nullable(),
  venue: z.string().optional().nullable(),
  year: z.number().optional().nullable(),
});
export const insertSummarySchema = createInsertSchema(summaries).omit({ id: true, createdAt: true });
export const insertTagSchema = createInsertSchema(tags).omit({ id: true });

export type Paper = typeof papers.$inferSelect;
export type InsertPaper = z.infer<typeof insertPaperSchema>;
export type Summary = typeof summaries.$inferSelect;
export type Tag = typeof tags.$inferSelect;

// News Feed for curated research papers from top companies
export const newsItems = pgTable("news_items", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  summary: text("summary"),
  authors: text("authors").array(),
  company: text("company").notNull(), // Meta, Google, Netflix, Pinterest, Kuaishou, Alibaba, etc.
  sourceType: text("source_type").notNull(), // blog, conference, workshop, arxiv
  category: text("category").default("Other"), // Research category from PAPER_CATEGORIES
  venue: text("venue"), // RecSys, KDD, WWW, NeurIPS, ICML, etc.
  year: integer("year"),
  url: text("url").notNull(),
  tags: text("tags").array(),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  // AI Analysis fields
  analysisStatus: text("analysis_status").default("pending"), // pending, processing, completed, failed
  plainEnglish: text("plain_english"),
  technicalNovelty: text("technical_novelty"),
  businessImpact: text("business_impact"),
  // Business impact score (1-100) for sorting, weighted by company scale
  businessImpactScore: integer("business_impact_score"),
  // Citation count for academic impact
  citations: integer("citations"),
});

// Track when news feed was last refreshed
export const feedMetadata = pgTable("feed_metadata", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: text("value"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertNewsItemSchema = createInsertSchema(newsItems).omit({ id: true, createdAt: true });
export type NewsItem = typeof newsItems.$inferSelect;
export type InsertNewsItem = z.infer<typeof insertNewsItemSchema>;

// Durable quota ledger, independent of paper/chat deletion. No content or secrets stored.
export const aiUsage = pgTable("ai_usage", {
  id: text("id").primaryKey(), month: text("month").notNull(), userId: text("user_id").notNull(),
  kind: text("kind").notNull(), costMicros: integer("cost_micros").notNull(),
});
