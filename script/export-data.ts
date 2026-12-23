import fs from "node:fs/promises";
import path from "node:path";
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
import { ObjectStorageService } from "../server/replit_integrations/object_storage/objectStorage";

const OUTPUT_DIR = path.resolve(process.cwd(), process.env.MIGRATION_DIR || "migration-bundle");
const FILES_DIR = path.join(OUTPUT_DIR, "files");

async function main() {
  await fs.mkdir(FILES_DIR, { recursive: true });

  console.log(`[migrate:export] Reading tables from source PostgreSQL database...`);
  const [
    userRows,
    paperRows,
    summaryRows,
    tagRows,
    newsItemRows,
    feedMetaRows,
    conversationRows,
    messageRows,
  ] = await Promise.all([
    db.select().from(users),
    db.select().from(papers),
    db.select().from(summaries),
    db.select().from(tags),
    db.select().from(newsItems),
    db.select().from(feedMetadata),
    db.select().from(conversations),
    db.select().from(messages),
  ]);

  const objectStorage = new ObjectStorageService();
  const exportedFiles: Array<{
    paperId: number;
    userId: string;
    originalFilePath: string;
    localRelativePath: string;
    bytes: number;
  }> = [];
  const missingFiles: Array<{ paperId: number; originalFilePath: string; reason: string }> = [];

  for (const paper of paperRows) {
    if (!paper.filePath) continue;
    try {
      const objectFile = await objectStorage.getObjectEntityFile(paper.filePath);
      const [buffer] = await objectFile.download();
      const baseName = path.basename(paper.filePath).replace(/[^a-zA-Z0-9._-]/g, "_") || `paper-${paper.id}.pdf`;
      const fileName = baseName.toLowerCase().endsWith(".pdf") ? baseName : `${baseName}.pdf`;
      const localFileName = `paper-${paper.id}-${fileName}`;
      const localPath = path.join(FILES_DIR, localFileName);
      await fs.writeFile(localPath, buffer);
      exportedFiles.push({
        paperId: paper.id,
        userId: paper.userId,
        originalFilePath: paper.filePath,
        localRelativePath: path.join("files", localFileName),
        bytes: buffer.length,
      });
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      console.warn(`[migrate:export] Could not download PDF for paper #${paper.id} (${paper.filePath}): ${reason}`);
      missingFiles.push({ paperId: paper.id, originalFilePath: paper.filePath, reason });
    }
  }

  // Note: `sessions` is intentionally excluded because Replit OIDC sessions cannot
  // be reused after moving to Auth0 on Vercel. Users sign in again with their
  // verified email to link to their preserved `users.id` and records.
  const bundle = {
    exportedAt: new Date().toISOString(),
    counts: {
      users: userRows.length,
      papers: paperRows.length,
      summaries: summaryRows.length,
      tags: tagRows.length,
      newsItems: newsItemRows.length,
      feedMetadata: feedMetaRows.length,
      conversations: conversationRows.length,
      messages: messageRows.length,
      filesExported: exportedFiles.length,
      filesMissing: missingFiles.length,
    },
    tables: {
      users: userRows,
      papers: paperRows,
      summaries: summaryRows,
      tags: tagRows,
      newsItems: newsItemRows,
      feedMetadata: feedMetaRows,
      conversations: conversationRows,
      messages: messageRows,
    },
    exportedFiles,
    missingFiles,
  };

  const manifestPath = path.join(OUTPUT_DIR, "data.json");
  await fs.writeFile(manifestPath, JSON.stringify(bundle, null, 2), "utf-8");

  console.log(`[migrate:export] Export complete -> ${OUTPUT_DIR}`);
  console.log(JSON.stringify(bundle.counts, null, 2));
  console.log(`[migrate:export] IMPORTANT: Do NOT commit ${path.basename(OUTPUT_DIR)}/ to Git.`);
}

main()
  .catch((err) => {
    console.error("[migrate:export] Failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
