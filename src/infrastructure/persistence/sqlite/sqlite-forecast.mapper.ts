import type { DailyForecastSlice } from "../../../domain/types/forecast.types.js";

type DailyForecastRow = {
  date: string;
  temperature2mMax: number | null;
  temperature2mMin: number | null;
  snowfallSum: number | null;
  rainSum: number | null;
  sunshineDuration: number | null;
  windSpeed10mMax: number | null;
  windGusts10mMax: number | null;
};

export function toDailyForecastSlice(row: DailyForecastRow): DailyForecastSlice {
  return {
    date: row.date,
    temperature2mMax: row.temperature2mMax,
    temperature2mMin: row.temperature2mMin,
    snowfallSum: row.snowfallSum,
    rainSum: row.rainSum,
    sunshineDuration: row.sunshineDuration,
    windSpeed10mMax: row.windSpeed10mMax,
    windGusts10mMax: row.windGusts10mMax,
  };
}

export function fromDailyForecastSlice(day: DailyForecastSlice) {
  return {
    date: day.date,
    temperature2mMax: day.temperature2mMax,
    temperature2mMin: day.temperature2mMin,
    snowfallSum: day.snowfallSum,
    rainSum: day.rainSum,
    sunshineDuration: day.sunshineDuration,
    windSpeed10mMax: day.windSpeed10mMax,
    windGusts10mMax: day.windGusts10mMax,
  };
}