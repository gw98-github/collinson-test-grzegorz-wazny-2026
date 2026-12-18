import type { ForecastLocation } from "../../domain/forecast-location.js";
import type { PlaceRef } from "../../domain/place-ref.js";
import type { DailyForecastSlice } from "../daily-forecast.types.js";
import { OpenMeteoAdapter } from "./open-meteo/open-meteo.adapter.js";
import type { WeatherProvider } from "./weather-provider.js";

export class ProviderChain {
  constructor(private readonly providers: WeatherProvider[]) {}

  async searchLocations(query: string, limit: number): Promise<PlaceRef[]> {
    for (const provider of this.providers) {
      const results = await provider.searchLocations(query, limit);
      if (results.length > 0) {
        return results;
      }
    }
    // TODO: append fallback providers (e.g. alternate geocoder) to the chain when adding links.
    return [];
  }

  async fetchDailyForecast(
    location: ForecastLocation,
  ): Promise<DailyForecastSlice[]> {
    const provider = this.providers[0];
    if (!provider) {
      throw new Error("No weather providers configured");
    }
    return provider.fetchDailyForecast(location);
  }
}

export function createWeatherProviderChain(): ProviderChain {
  return new ProviderChain([new OpenMeteoAdapter()]);
}

export const weatherProviderChain = createWeatherProviderChain();