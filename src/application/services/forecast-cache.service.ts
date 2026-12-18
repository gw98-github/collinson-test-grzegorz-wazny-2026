import type { DailyForecastSlice } from "../../domain/types/forecast.types.js";
import type { ForecastLocation } from "../../domain/types/location.types.js";
import type { ForecastRepository } from "../ports/forecast.repository.js";
import type { WeatherGateway } from "../ports/weather.gateway.js";

export type CacheRefreshLogger = {
  warn(payload: object, message: string): void;
};

export class ForecastCacheService {
  constructor(
    private readonly weather: Pick<WeatherGateway, "fetchDailyForecast">,
    private readonly repository: ForecastRepository,
    private readonly ttlMs: number,
    private readonly logger?: CacheRefreshLogger,
  ) {}

  async getDailyForecast(
    location: ForecastLocation,
  ): Promise<DailyForecastSlice[]> {
    const cached = await this.repository.findBundle(location);
    const now = Date.now();

    if (cached !== null && now - cached.fetchedAt.getTime() < this.ttlMs) {
      return cached.days;
    }

    try {
      const days = await this.weather.fetchDailyForecast(location);
      const fetchedAt = new Date();
      await this.repository.upsertBundle(location, days, fetchedAt);
      return days;
    } catch (err) {
      if (cached !== null) {
        this.logger?.warn(
          { err, location },
          "Forecast refresh failed; returning stale cache",
        );
        return cached.days;
      }
      throw err;
    }
  }
}