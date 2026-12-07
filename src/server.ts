import { app } from "./app.js";
import { env } from "./config/env.js";
import { prisma } from "./config/db.js";
import { logger } from "./config/logger.js";

async function startServer() {
  await prisma.$connect();
  logger.info("database_connected");

  const server = app.listen(env.PORT, () => {
    logger.info("server_listening", { port: env.PORT });
  });

  process.once("SIGINT", () => void shutdown("SIGINT", server));
  process.once("SIGTERM", () => void shutdown("SIGTERM", server));
}

async function shutdown(signal: string, server: ReturnType<typeof app.listen>) {
  logger.info("shutdown_started", { signal });
  server.close(async (closeError) => {
    if (closeError) {
      logger.error("http_server_close_failed", { errorName: closeError.name });
      process.exitCode = 1;
    }

    try {
      await prisma.$disconnect();
      logger.info("database_disconnected");
    } catch (error) {
      logger.error("database_disconnect_failed", {
        errorName: error instanceof Error ? error.name : "UnknownError"
      });
      process.exitCode = 1;
    }
  });
}

startServer().catch(async (error) => {
  logger.error("server_start_failed", {
    errorName: error instanceof Error ? error.name : "UnknownError",
    errorCode: typeof error?.code === "string" ? error.code : undefined
  });
  try {
    await prisma.$disconnect();
  } catch (disconnectError) {
    logger.error("database_disconnect_failed", {
      errorName: disconnectError instanceof Error ? disconnectError.name : "UnknownError"
    });
  }
  process.exitCode = 1;
});
