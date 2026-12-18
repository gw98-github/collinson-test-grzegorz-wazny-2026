import type { ForecastLocation } from "../domain/forecast-location.js";
import type { DailyForecastSlice } from "../weather/daily-forecast.types.js";
import type {
  ForecastBundle,
  ForecastRepository,
} from "./forecast.repository.js";

function locationKey(location: ForecastLocation): string {
  return `${location.latitude}:${location.longitude}`;
}

export class InMemoryForecastRepository implements ForecastRepository {
  private readonly store = new Map<string, ForecastBundle>();

  async findBundle(location: ForecastLocation): Promise<ForecastBundle | null> {
    const bundle = this.store.get(locationKey(location));
    if (!bundle) {
      return null;
    }
    return {
      fetchedAt: bundle.fetchedAt,
      days: bundle.days.map((day) => ({ ...day })),
    };
  }

  async upsertBundle(
    location: ForecastLocation,
    days: DailyForecastSlice[],
    fetchedAt: Date,
  ): Promise<void> {
    this.store.set(locationKey(location), {
      fetchedAt,
      days: days.map((day) => ({ ...day })),
    });
  }
}