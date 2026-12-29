import cors from "cors";
import express from "express";
import { createHandler } from "graphql-http/lib/use/express";
import { createServer } from "node:http";
import { ORIGINS, PORT } from "./config/config.service";
import { globalErrorHandler } from "./common/middlewares";
import { cacheService } from "./common/services";
import { connectDB } from "./database";
import { authRouter, initGateway, chatRouter, notificationRouter, postRouter, schema, userRouter } from "./modules";

const bootstrap = async () => {
  await connectDB();
  await cacheService.connect();

  const app = express();
  app.use(cors(ORIGINS.length ? { origin: ORIGINS } : {}), express.json({ limit: "100kb" }));

  app.get("/", (_req, res) => {
    res.json({ message: "server is healthy" });
  });
  app.all("/graphql", createHandler({ schema, context: (req) => ({ req: req.raw }) }));
  app.use("/auth", authRouter);
  app.use("/post", postRouter);
  app.use("/notification", notificationRouter);
  app.use("/user", userRouter);
  app.use("/chat", chatRouter);

  app.use((_req, res) => {
    res.status(404).json({ message: "Route not found" });
  });
  app.use(globalErrorHandler);

  const server = createServer(app);
  initGateway(server);
  server.listen(PORT, () => console.log(`server connected on port ${PORT}`));
};

bootstrap().catch((error) => {
  console.error("Failed to start:", error.message);
  process.exit(1);
});
