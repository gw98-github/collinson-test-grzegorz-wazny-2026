import type { ForecastCacheService } from "./weather/forecast-cache.service.js";

declare module "mercurius" {
  interface MercuriusContext {
    forecastCache: ForecastCacheService;
  }
}