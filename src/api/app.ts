import Fastify from "fastify";
import { ForecastCleanupJob } from "../application/jobs/forecast-cleanup.job.js";
import { ForecastCacheService } from "../application/services/forecast-cache.service.js";
import {
  forecastCache as forecastCacheConfig,
  forecastCleanup as forecastCleanupConfig,
} from "../infrastructure/config/app.constants.js";
import { env } from "../infrastructure/config/index.js";
import {
  createPrismaClient,
  runMigrations,
} from "../infrastructure/persistence/sqlite/database.js";
import { SqliteForecastRepository } from "../infrastructure/persistence/sqlite/sqlite-forecast.repository.js";
import { weatherGatewayChain } from "../infrastructure/weather/weather-gateway.chain.js";
import { graphqlPlugin } from "./graphql/plugin.js";

export type BuildAppOptions = {
  enableForecastCleanupOnListen?: boolean;
};

export async function buildApp(options?: BuildAppOptions) {
  runMigrations();

  const prisma = createPrismaClient();
  // TODO: Here we can change the repository to use a different database, by creating a new class that implements the ForecastRepository interface
  const repository = new SqliteForecastRepository(prisma);
  const ttlMs = forecastCacheConfig.ttlHours * 60 * 60 * 1000;

  const app = Fastify({
    logger: true,
  });

  app.decorate("prisma", prisma);
  app.decorate("weather", weatherGatewayChain);
  app.decorate(
    "forecastCache",
    new ForecastCacheService(weatherGatewayChain, repository, ttlMs, app.log),
  );

  const forecastCleanupJob = new ForecastCleanupJob(
    repository,
    forecastCleanupConfig,
    app.log,
  );
  const enableForecastCleanupOnListen =
    options?.enableForecastCleanupOnListen ?? env.NODE_ENV !== "test";
  if (enableForecastCleanupOnListen) {
    app.addHook("onListen", () => {
      forecastCleanupJob.start();
    });
  }

  app.addHook("onClose", async () => {
    forecastCleanupJob.stop();
    await prisma.$disconnect();
  });

  await app.register(graphqlPlugin);

  return app;
}
