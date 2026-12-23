import {
  dedupeNewsItems,
  refreshFeed,
  syncCategories,
  syncPublishedDates,
  updateLastRefreshed,
} from "../server/auto-seed";
import { pool } from "../server/db";

async function main() {
  console.log("[feed:sync] Deduplicating existing news items...");
  const dedupeResult = await dedupeNewsItems();

  console.log("[feed:sync] Adding new curated papers...");
  const feedResult = await refreshFeed();

  console.log("[feed:sync] Syncing published dates and categories...");
  const datesResult = await syncPublishedDates();
  const categoriesResult = await syncCategories();

  await updateLastRefreshed();

  console.log(
    `[feed:sync] Complete: +${feedResult.added} added, ${dedupeResult.removed} duplicates removed, ` +
      `${datesResult.updated} dates synced, ${categoriesResult.updated} categories synced, ${feedResult.total} total items.`,
  );
}

main()
  .catch((err) => {
    console.error("[feed:sync] Failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
