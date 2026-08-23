import express, { type Express } from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";

import { env } from "./config/env";
import { openApiSpec } from "./config/openapi";
import { apiLimiter } from "./middlewares/rateLimit";
import { errorHandler, notFoundHandler } from "./middlewares/error";
import { httpLoggerStream } from "./utils/logger";
import routes from "./routes";

export const createApp = (): Express => {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(",").map((s) => s.trim()),
      credentials: true,
    })
  );
  app.use(compression());
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  if (env.NODE_ENV !== "test") {
    app.use(morgan("dev", { stream: httpLoggerStream }));
  }

  // Health check (used by Render and uptime monitors). Must be public + unrated.
  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok", uptime: process.uptime() });
  });

  // Welcome route at root /
  app.get("/", (_req, res) => {
    res.status(200).json({
      name: "RentEase API",
      message: "Welcome to RentEase API server",
      status: "online",
      docs: "/docs",
      health: "/health",
      apiPrefix: env.API_PREFIX,
    });
  });

  app.use(env.API_PREFIX, apiLimiter, routes);
  app.use("/docs", swaggerUi.serve, swaggerUi.setup(openApiSpec));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
