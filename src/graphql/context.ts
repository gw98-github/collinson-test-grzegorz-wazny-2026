import type { ForecastCacheService } from "../weather/forecast-cache.service.js";

export type GraphqlContext = {
  forecastCache: ForecastCacheService;
};