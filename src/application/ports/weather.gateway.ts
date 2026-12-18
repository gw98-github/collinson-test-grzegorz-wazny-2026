import type { DailyForecastSlice } from "../../domain/types/forecast.types.js";
import type { ForecastLocation, PlaceRef } from "../../domain/types/location.types.js";

export type WeatherGateway = {
  readonly id: string;
  searchLocations(query: string, limit: number): Promise<PlaceRef[]>;
  fetchDailyForecast(location: ForecastLocation): Promise<DailyForecastSlice[]>;
};