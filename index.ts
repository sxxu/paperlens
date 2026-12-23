import express from "express";
import { configureApp, createHttpServer } from "./server/create-app";

const app = express();
const initialization = configureApp(app, createHttpServer(app), { serverless: true });

// Vercel imports the Express app as a single serverless function. Hold each
// request until OIDC discovery and route registration finish on cold start.
app.use((req, res, next) => {
  void initialization.then(() => next()).catch(next);
});

export default app;
