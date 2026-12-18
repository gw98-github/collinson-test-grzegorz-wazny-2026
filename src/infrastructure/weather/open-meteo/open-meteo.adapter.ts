import type { WeatherGateway } from "../../../application/ports/weather.gateway.js";
import type { DailyForecastSlice } from "../../../domain/types/forecast.types.js";
import type { ForecastLocation, PlaceRef } from "../../../domain/types/location.types.js";
import { geocoding } from "../../config/index.js";
import { mapGeocodingResponse } from "./geocoding.mapper.js";
import { mapForecastResponse } from "./forecast.mapper.js";
import { assertOpenMeteoOk } from "./http-error.js";
import type {
  OpenMeteoDailyResponse,
  OpenMeteoGeocodingResponse,
} from "./open-meteo.types.js";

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

export class OpenMeteoAdapter implements WeatherGateway {
  readonly id = "open-meteo";

  async searchLocations(query: string, limit: number): Promise<PlaceRef[]> {
    const fetchCount = Math.min(geocoding.providerFetchCount, 100);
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