import type { ForecastCacheService } from "../application/services/forecast-cache.service.js";
import type { WeatherGateway } from "../application/ports/weather.gateway.js";

declare module "mercurius" {
  interface MercuriusContext {
    forecastCache: ForecastCacheService;
    weather: WeatherGateway;
  }
}