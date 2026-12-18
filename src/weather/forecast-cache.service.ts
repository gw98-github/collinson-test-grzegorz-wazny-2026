import type { FastifyBaseLogger } from "fastify";
import type { ForecastLocation } from "../domain/forecast-location.js";
import type { ForecastRepository } from "../storage/forecast.repository.js";
import type { DailyForecastSlice } from "./daily-forecast.types.js";
import type { ProviderChain } from "./providers/provider-chain.js";

export class ForecastCacheService {
  constructor(
    private readonly provider: Pick<ProviderChain, "fetchDailyForecast">,
    private readonly repository: ForecastRepository,
    private readonly ttlMs: number,
    private readonly logger?: FastifyBaseLogger,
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
      const days = await this.provider.fetchDailyForecast(location);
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