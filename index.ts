import express from "express";

const app = express();
let initialized = false;
let initialization: Promise<void>;
// No user data or credential values are exposed by this health endpoint.
app.get("/api/health", (_req, res) => {
  res.set("Cache-Control", "no-store");
  res.status(initialized ? 200 : 503).json({ ready: initialized });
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
