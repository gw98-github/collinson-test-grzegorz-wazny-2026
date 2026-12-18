import type { ForecastLocation } from "../domain/forecast-location.js";
import type { DailyForecastSlice } from "../weather/daily-forecast.types.js";

export type ForecastBundle = {
  fetchedAt: Date;
  days: DailyForecastSlice[];
};

export interface ForecastRepository {
  findBundle(location: ForecastLocation): Promise<ForecastBundle | null>;
  upsertBundle(
    location: ForecastLocation,
    days: DailyForecastSlice[],
    fetchedAt: Date,
  ): Promise<void>;
}