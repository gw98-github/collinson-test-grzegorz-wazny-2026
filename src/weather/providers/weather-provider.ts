import type { ForecastLocation } from "../../domain/forecast-location.js";
import type { PlaceRef } from "../../domain/place-ref.js";
import type { DailyForecastSlice } from "../daily-forecast.types.js";

export abstract class WeatherProvider {
  abstract readonly id: string;

  abstract searchLocations(
    query: string,
    limit: number,
  ): Promise<PlaceRef[]>;

  abstract fetchDailyForecast(
    location: ForecastLocation,
  ): Promise<DailyForecastSlice[]>;
}