import { geocodingConfig } from "../../../config/geocoding.js";
import type { ForecastLocation } from "../../../domain/forecast-location.js";
import type { PlaceRef } from "../../../domain/place-ref.js";
import type { DailyForecastSlice } from "../../daily-forecast.types.js";
import { WeatherProvider } from "../weather-provider.js";
import { mapGeocodingResponse } from "./geocoding.mapper.js";
import type { OpenMeteoGeocodingResponse } from "./geocoding.types.js";
import { mapForecastResponse } from "./forecast.mapper.js";
import { assertOpenMeteoOk } from "./http-error.js";
import type { OpenMeteoDailyResponse } from "./forecast.types.js";

const GEOCODING_BASE = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_BASE = "https://api.open-meteo.com/v1/forecast";

const DAILY_VARIABLES = [
  "temperature_2m_max",
  "temperature_2m_min",
  "snowfall_sum",
  "rain_sum",
  "sunshine_duration",
  "windspeed_10m_max",
  "windgusts_10m_max",
].join(",");

export class OpenMeteoAdapter extends WeatherProvider {
  readonly id = "open-meteo";

  async searchLocations(query: string, limit: number): Promise<PlaceRef[]> {
    const fetchCount = Math.min(geocodingConfig.providerFetchCount, 100);
    const params = new URLSearchParams({
      name: query,
      count: String(fetchCount),
      language: "en",
      format: "json",
    });

    const response = await fetch(`${GEOCODING_BASE}?${params}`);
    await assertOpenMeteoOk(response, this.id, "geocoding");

    const body = (await response.json()) as OpenMeteoGeocodingResponse;
    return mapGeocodingResponse(body, limit);
  }

  async fetchDailyForecast(
    location: ForecastLocation,
  ): Promise<DailyForecastSlice[]> {
    const params = new URLSearchParams({
      latitude: String(location.latitude),
      longitude: String(location.longitude),
      forecast_days: "7",
      timezone: "auto",
      daily: DAILY_VARIABLES,
    });

    const response = await fetch(`${FORECAST_BASE}?${params}`);
    await assertOpenMeteoOk(response, this.id, "forecast");

    const body = (await response.json()) as OpenMeteoDailyResponse;
    return mapForecastResponse(body);
  }
}