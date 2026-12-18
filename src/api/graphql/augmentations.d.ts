import type { ForecastCacheService } from "../../application/services/forecast-cache.service.js";
import type { WeatherGateway } from "../../application/ports/weather.gateway.js";
import type { PrismaClient } from "@prisma/client";

declare module "fastify" {
  interface FastifyInstance {
    prisma: PrismaClient;
    weather: WeatherGateway;
    forecastCache: ForecastCacheService;
  }
}

declare module "mercurius" {
  interface MercuriusContext {
    forecastCache: ForecastCacheService;
    weather: WeatherGateway;
  }
}