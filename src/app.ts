import Fastify from "fastify";
import { forecastCache as forecastCacheConfig } from "./config/index.js";
import { graphqlPlugin } from "./graphql/plugin.js";
import {
  createPrismaClient,
  runMigrations,
} from "./storage/sqlite/database.js";
import { SqliteForecastRepository } from "./storage/sqlite/sqlite-forecast.repository.js";
import { ForecastCacheService } from "./weather/forecast-cache.service.js";
import { weatherProviderChain } from "./weather/providers/provider-chain.js";

export async function buildApp() {
  runMigrations();

  const prisma = createPrismaClient();
  const repository = new SqliteForecastRepository(prisma);
  const ttlMs = forecastCacheConfig.ttlHours * 60 * 60 * 1000;

  const app = Fastify({
    logger: true,
  });

  app.decorate("prisma", prisma);
  app.decorate(
    "forecastCache",
    new ForecastCacheService(
      weatherProviderChain,
      repository,
      ttlMs,
      app.log,
    ),
  );

  app.addHook("onClose", async () => {
    await prisma.$disconnect();
  });

  await app.register(graphqlPlugin);

  return app;
}