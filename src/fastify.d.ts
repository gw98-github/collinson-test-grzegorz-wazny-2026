import type { PrismaClient } from "@prisma/client";
import type { ForecastCacheService } from "./weather/forecast-cache.service.js";

declare module "fastify" {
  interface FastifyInstance {
    prisma: PrismaClient;
    forecastCache: ForecastCacheService;
  }
}