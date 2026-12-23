import pg from "pg";
import { spawnSync } from "node:child_process";

// Never initialize production or unrelated preview branches.
if (process.env.VERCEL_ENV !== "preview" || process.env.VERCEL_GIT_COMMIT_REF !== "clerk-vercel-migration") {
  console.log("Preview schema initialization skipped.");
  process.exit(0);
}
if (!process.env.DATABASE_URL) throw new Error("Preview DATABASE_URL missing");
const pool = new pg.Pool({connectionString: process.env.DATABASE_URL});
const required = ["users","papers","summaries","tags","news_items","feed_metadata","ai_usage","sessions","conversations","messages"];
let empty;
try {
  const {rows} = await pool.query("select tablename from pg_tables where schemaname = 'public'");
  const tables = new Set(rows.map(r => r.tablename));
  empty = tables.size === 0;
  if (!empty && !required.every(t => tables.has(t))) throw new Error("Preview schema is partially initialized; refusing automatic changes.");
} finally { await pool.end(); }
if (!empty) { console.log("Existing Preview schema preserved."); process.exit(0); }
const result = spawnSync("npm", ["run","db:push"], {stdio:["ignore","inherit","inherit"], timeout:120000});
if (result.error || result.status !== 0) throw new Error("Preview schema initialization failed.");
console.log("Preview schema initialized.");
