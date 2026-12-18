import type { DailyForecastSlice } from "../../domain/types/forecast.types.js";
import type { ForecastLocation } from "../../domain/types/location.types.js";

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
  deleteDailyForecastsBefore(cutoffDate: string): Promise<number>;
}