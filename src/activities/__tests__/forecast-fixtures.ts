import type { DailyForecastSlice } from "../../weather/daily-forecast.types.js";

const BASE_DATE = "2026-06-15";

export function forecastDay(
  overrides: Partial<DailyForecastSlice> = {},
): DailyForecastSlice {
  return {
    date: BASE_DATE,
    temperature2mMax: null,
    temperature2mMin: null,
    snowfallSum: null,
    rainSum: null,
    sunshineDuration: null,
    windSpeed10mMax: null,
    windGusts10mMax: null,
    ...overrides,
  };
}

export const pleasantOutdoorNumbers = {
  temperature2mMax: 18,
  temperature2mMin: 12,
  rainSum: 0,
  sunshineDuration: 6 * 3600,
  windSpeed10mMax: 12,
} as const;

export const pleasantSkiingNumbers = {
  temperature2mMax: -1,
  temperature2mMin: -4,
  snowfallSum: 12,
  rainSum: 0,
  sunshineDuration: 4 * 3600,
  windSpeed10mMax: 12,
  windGusts10mMax: 22,
} as const;

export const pleasantSurfingNumbers = {
  windSpeed10mMax: 18,
  windGusts10mMax: 30,
  rainSum: 0,
  temperature2mMax: 14,
  sunshineDuration: 5 * 3600,
} as const;