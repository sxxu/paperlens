import express from "express";
import { configureApp, createHttpServer } from "./server/create-app";

const app = express();
// Register the initialization gate before all routes, including the public cron.
let initialization: Promise<void>;
app.use((_req, res, next) => {
  void initialization.then(() => next(), () => res.status(503).json({ message: "Application configuration incomplete." }));
});
initialization = configureApp(app, createHttpServer(app), { serverless: true });
void initialization.catch(() => console.error("PaperLens initialization failed; check server configuration."));
export default app;
