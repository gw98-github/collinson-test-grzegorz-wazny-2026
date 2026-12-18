import type { ForecastCacheService } from "../../application/services/forecast-cache.service.js";
import type { WeatherGateway } from "../../application/ports/weather.gateway.js";

export type GraphqlContext = {
  forecastCache: ForecastCacheService;
  weather: WeatherGateway;
};