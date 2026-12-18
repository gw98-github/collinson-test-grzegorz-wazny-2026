import Fastify from "fastify";
import { ForecastCacheService } from "../application/services/forecast-cache.service.js";
import { forecastCache as forecastCacheConfig } from "../infrastructure/config/app.constants.js";
import {
  createPrismaClient,
  runMigrations,
} from "../infrastructure/persistence/sqlite/database.js";
import { SqliteForecastRepository } from "../infrastructure/persistence/sqlite/sqlite-forecast.repository.js";
import { weatherGatewayChain } from "../infrastructure/weather/weather-gateway.chain.js";
import { graphqlPlugin } from "./graphql/plugin.js";

export async function buildApp() {
  runMigrations();

  const prisma = createPrismaClient();
  const repository = new SqliteForecastRepository(prisma);
  const ttlMs = forecastCacheConfig.ttlHours * 60 * 60 * 1000;

  const app = Fastify({
    logger: true,
  });

  app.decorate("prisma", prisma);
  app.decorate("weather", weatherGatewayChain);
  app.decorate(
    "forecastCache",
    new ForecastCacheService(
      weatherGatewayChain,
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