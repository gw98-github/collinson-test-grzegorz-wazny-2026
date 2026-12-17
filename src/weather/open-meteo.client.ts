import {
  mapOpenMeteoDailyResponse,
  type DailyForecastSlice,
} from "./open-meteo.types.js";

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

export type ForecastLocation = {
  latitude: number;
  longitude: number;
  timezone: string;
};

export async function fetchDailyForecast(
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

  if (!response.ok) {
    throw new Error(
      `Open-Meteo forecast failed: ${response.status} ${response.statusText}`,
    );
  }

  const body = (await response.json()) as Parameters<
    typeof mapOpenMeteoDailyResponse
  >[0];

  return mapOpenMeteoDailyResponse(body);
}