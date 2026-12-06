import cors from "cors";
import express from "express";
import { ORIGINS, PORT } from "./config/config.service";
import { globalErrorHandler } from "./common/middlewares";
import { cacheService } from "./common/services";
import { connectDB } from "./database";
import { authRouter, notificationRouter, postRouter } from "./modules";

const bootstrap = async () => {
  await connectDB();
  await cacheService.connect();

  const app = express();
  app.use(cors(ORIGINS.length ? { origin: ORIGINS } : {}), express.json({ limit: "100kb" }));

  app.get("/", (_req, res) => {
    res.json({ message: "server is healthy" });
  });
  app.use("/auth", authRouter);
  app.use("/post", postRouter);
  app.use("/notification", notificationRouter);

  app.use((_req, res) => {
    res.status(404).json({ message: "Route not found" });
  });
  app.use(globalErrorHandler);

  app.listen(PORT, () => console.log(`server connected on port ${PORT}`));
};

bootstrap().catch((error) => {
  console.error("Failed to start:", error.message);
  process.exit(1);
});
