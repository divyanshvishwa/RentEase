import { createApp } from "./app";
import { env } from "./config/env";
import { prisma } from "./config/prisma";
import { logger } from "./utils/logger";

const app = createApp();

const server = app.listen(env.PORT, () => {
  logger.info(`🚀 RentEase API listening on http://localhost:${env.PORT}${env.API_PREFIX}`);
  logger.info(`📚 Swagger UI:  http://localhost:${env.PORT}/docs`);
});

const shutdown = async (signal: string) => {
  logger.info(`Received ${signal}. Shutting down gracefully...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
};

["SIGINT", "SIGTERM"].forEach((s) => process.on(s, () => shutdown(s)));

process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled rejection", { reason });
});
process.on("uncaughtException", (err) => {
  logger.error("Uncaught exception", { err });
  process.exit(1);
});
