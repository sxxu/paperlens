import express from "express";
import { configureApp, createHttpServer } from "./create-app";

const app = express();
const httpServer = createHttpServer(app);

(async () => {
  await configureApp(app, httpServer);

  const port = parseInt(process.env.PORT || "5000", 10);
  httpServer.listen(
    { port, host: "0.0.0.0", reusePort: true },
    () => console.log(`${new Date().toISOString()} [express] serving on port ${port}`),
  );
})();
