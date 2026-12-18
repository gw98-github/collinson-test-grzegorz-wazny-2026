import type { DailyForecastSlice } from "../../../domain/types/forecast.types.js";
import type { OpenMeteoDailyResponse } from "./open-meteo.types.js";

function toNullableNumber(value: number | null | undefined): number | null {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return null;
  }
  return value;
}

export function mapForecastResponse(body: OpenMeteoDailyResponse): DailyForecastSlice[] {
  const { daily } = body;
  return daily.time.map((date, i) => ({
    date,
    temperature2mMax: toNullableNumber(daily.temperature_2m_max[i]),
    temperature2mMin: toNullableNumber(daily.temperature_2m_min[i]),
    snowfallSum: toNullableNumber(daily.snowfall_sum[i]),
    rainSum: toNullableNumber(daily.rain_sum[i]),
    sunshineDuration: toNullableNumber(daily.sunshine_duration[i]),
    windSpeed10mMax: toNullableNumber(daily.windspeed_10m_max[i]),
    windGusts10mMax: toNullableNumber(daily.windgusts_10m_max[i]),
  }));
}