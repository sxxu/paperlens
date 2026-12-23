import express from "express";

const app = express();
let initialized = false;
let initialization: Promise<void>;
// No user data or credential values are exposed by this health endpoint.
app.get("/api/health", async (_req, res) => {
  res.set("Cache-Control", "no-store");
  let ready = initialized;
  if (ready && process.env.VERCEL === "1") {
    ready = Boolean(process.env.CLERK_SECRET_KEY && process.env.CLERK_PUBLISHABLE_KEY && process.env.ANTHROPIC_API_KEY && process.env.BLOB_READ_WRITE_TOKEN);
    if (ready) {
      try {
        const { pool } = await import("./server/db");
        const result = await pool.query("select to_regclass('public.ai_usage') is not null and to_regclass('public.users') is not null and to_regclass('public.papers') is not null as ready");
        ready = result.rows[0].ready === true;
      } catch { ready = false; }
    }
  }
  res.status(ready ? 200 : 503).json({ ready });
});
app.use((_req, res, next) => {
  void initialization.then(() => next(), () => res.status(503).json({ message: "Application configuration incomplete." }));
});
initialization = import("./server/create-app").then(async ({ configureApp, createHttpServer }) => {
  await configureApp(app, createHttpServer(app), { serverless: true });
  initialized = true;
});
void initialization.catch(() => console.error("PaperLens initialization failed; check server configuration."));
export default app;
