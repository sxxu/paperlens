import fs from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";
import { sql } from "drizzle-orm";
import { db, pool } from "../server/db";
import {
  conversations,
  feedMetadata,
  messages,
  newsItems,
  papers,
  summaries,
  tags,
  users,
} from "@shared/schema";
import { getUserStoragePrefix } from "../server/replit_integrations/object_storage/vercelBlob";

const INPUT_DIR = path.resolve(process.cwd(), process.env.MIGRATION_DIR || "migration-bundle");

function asDate(value: string | Date | null | undefined): Date | null {
  if (!value) return null;
  return value instanceof Date ? value : new Date(value);
}

async function resetSequence(tableName: string) {
  await db.execute(
    sql.raw(
      `SELECT setval(pg_get_serial_sequence('${tableName}', 'id'), COALESCE((SELECT MAX(id) FROM ${tableName}), 1), true);`,
    ),
  );
}

async function main() {
  const manifestPath = path.join(INPUT_DIR, "data.json");
  const raw = await fs.readFile(manifestPath, "utf-8");
  const bundle = JSON.parse(raw);
  const { tables, exportedFiles = [] } = bundle;
  if (bundle.missingFiles?.length) throw new Error("Export has missing PDFs; resolve before import.");
  // Prevent accidental merging of unrelated numeric IDs and user records.
  const existing = await pool.query("SELECT EXISTS (SELECT 1 FROM users) OR EXISTS (SELECT 1 FROM papers) OR EXISTS (SELECT 1 FROM news_items) OR EXISTS (SELECT 1 FROM conversations) AS populated");
  if (existing.rows[0].populated) throw new Error("Import requires an empty target database. Restore the pre-import snapshot before retrying.");

  const hasBlobToken = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
  if (exportedFiles.length > 0 && !hasBlobToken) {
    throw new Error(
      "BLOB_READ_WRITE_TOKEN is required to upload exported PDFs into your private Vercel Blob store.",
    );
  }

  // 1. Upload exported PDFs into private Vercel Blob under each user's scoped prefix
  const uploadedPathByPaperId = new Map<number, { filePath: string; fileUrl: string }>();
  for (const fileInfo of exportedFiles) {
    const localPath = path.join(INPUT_DIR, fileInfo.localRelativePath);
    const buffer = await fs.readFile(localPath);
    const targetPathname = `${getUserStoragePrefix(fileInfo.userId)}${path.basename(fileInfo.localRelativePath)}`;

    const blob = await put(targetPathname, buffer, {
      access: "private",
      contentType: "application/pdf",
      allowOverwrite: true,
      addRandomSuffix: false,
    });

    uploadedPathByPaperId.set(fileInfo.paperId, {
      filePath: blob.pathname,
      fileUrl: `/objects/${blob.pathname}`,
    });
    console.log(`[migrate:import] Uploaded PDF for paper #${fileInfo.paperId} -> ${blob.pathname}`);
  }

  // 2. Import users first (preserving original `id` so all foreign keys stay intact)
  for (const u of tables.users || []) {
    await db
      .insert(users)
      .values({
        id: u.id,
        email: u.email ?? null,
        auth0Sub: u.auth0Sub ?? null,
        firstName: u.firstName ?? null,
        lastName: u.lastName ?? null,
        profileImageUrl: u.profileImageUrl ?? null,
        createdAt: asDate(u.createdAt) ?? new Date(),
        updatedAt: asDate(u.updatedAt) ?? new Date(),
      })
      .onConflictDoNothing({ target: users.id });
  }

  // 3. Import papers with rewritten Vercel Blob file paths where uploaded
  for (const p of tables.papers || []) {
    const rewritten = uploadedPathByPaperId.get(p.id);
    await db
      .insert(papers)
      .values({
        id: p.id,
        userId: p.userId,
        title: p.title,
        authors: p.authors ?? null,
        abstract: p.abstract ?? null,
        venue: p.venue ?? null,
        year: p.year ?? null,
        category: p.category ?? "Other",
        fileUrl: rewritten ? rewritten.fileUrl : p.fileUrl,
        filePath: rewritten ? rewritten.filePath : p.filePath,
        processingStatus: p.processingStatus ?? "pending",
        feedSlug: p.feedSlug ?? null,
        createdAt: asDate(p.createdAt) ?? new Date(),
      })
      .onConflictDoNothing({ target: papers.id });
  }

  // 4. Import summaries
  for (const s of tables.summaries || []) {
    await db
      .insert(summaries)
      .values({
        id: s.id,
        paperId: s.paperId,
        plainEnglish: s.plainEnglish ?? null,
        technicalNovelty: s.technicalNovelty ?? null,
        businessImpact: s.businessImpact ?? null,
        verdict: s.verdict ?? null,
        verdictReason: s.verdictReason ?? null,
        createdAt: asDate(s.createdAt) ?? new Date(),
      })
      .onConflictDoNothing({ target: summaries.id });
  }

  // 5. Import tags
  for (const t of tables.tags || []) {
    await db
      .insert(tags)
      .values({
        id: t.id,
        paperId: t.paperId,
        name: t.name,
      })
      .onConflictDoNothing({ target: tags.id });
  }

  // 6. Import news items (including any AI analysis and citation counts already computed)
  for (const n of tables.newsItems || []) {
    await db
      .insert(newsItems)
      .values({
        id: n.id,
        slug: n.slug,
        title: n.title,
        summary: n.summary ?? null,
        authors: n.authors ?? null,
        company: n.company,
        sourceType: n.sourceType,
        category: n.category ?? "Other",
        venue: n.venue ?? null,
        year: n.year ?? null,
        url: n.url,
        tags: n.tags ?? null,
        publishedAt: asDate(n.publishedAt),
        createdAt: asDate(n.createdAt) ?? new Date(),
        analysisStatus: n.analysisStatus ?? "pending",
        plainEnglish: n.plainEnglish ?? null,
        technicalNovelty: n.technicalNovelty ?? null,
        businessImpact: n.businessImpact ?? null,
        businessImpactScore: n.businessImpactScore ?? null,
        citations: n.citations ?? null,
      })
      .onConflictDoNothing({ target: newsItems.slug });
  }

  // 7. Import feed metadata
  for (const m of tables.feedMetadata || []) {
    await db
      .insert(feedMetadata)
      .values({
        key: m.key,
        value: m.value ?? null,
        updatedAt: asDate(m.updatedAt) ?? new Date(),
      })
      .onConflictDoUpdate({
        target: feedMetadata.key,
        set: { value: m.value ?? null, updatedAt: asDate(m.updatedAt) ?? new Date() },
      });
  }

  // 8. Import conversations & messages
  for (const c of tables.conversations || []) {
    await db
      .insert(conversations)
      .values({
        id: c.id,
        userId: c.userId ?? null,
        title: c.title,
        createdAt: asDate(c.createdAt) ?? new Date(),
      })
      .onConflictDoNothing({ target: conversations.id });
  }

  for (const msg of tables.messages || []) {
    await db
      .insert(messages)
      .values({
        id: msg.id,
        conversationId: msg.conversationId,
        role: msg.role,
        content: msg.content,
        createdAt: asDate(msg.createdAt) ?? new Date(),
      })
      .onConflictDoNothing({ target: messages.id });
  }

  // 9. Reset PostgreSQL serial sequences so new inserts never collide with imported IDs
  for (const tableName of ["papers", "summaries", "tags", "news_items", "feed_metadata", "conversations", "messages"]) {
    await resetSequence(tableName);
  }

  console.log("[migrate:import] Database and Blob import complete.");
}

main()
  .catch((err) => {
    console.error("[migrate:import] Failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
