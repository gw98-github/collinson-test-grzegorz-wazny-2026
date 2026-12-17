import type { DailyForecastSlice } from "../weather/open-meteo.types.js";
import { clamp, weightedScore } from "./weighted-score.js";

// Dry, bright, mild, low-wind days score highest for walking around outside.
const WEIGHTS = {
  rainSum: 0.25,
  sunshineDuration: 0.3,
  temperature2mMax: 0.2,
  temperature2mMin: 0.1,
  windSpeed10mMax: 0.15,
} as const;

function scoreRain(mm: number): number {
  if (mm <= 0) return 100;
  if (mm >= 10) return 0;
  return 100 - mm * 10;
}

function scoreSunshine(seconds: number): number {
  const hours = seconds / 3600;
  if (hours >= 5) return 100;
  if (hours >= 2) return 60 + hours * 8;
  return clamp(hours * 25);
}

function scoreComfortMax(celsius: number): number {
  if (celsius >= 12 && celsius <= 22) return 100;
  if (celsius >= 5 && celsius <= 28) return 70;
  return 35;
}

function scoreComfortMin(celsius: number): number {
  if (celsius >= 5) return 100;
  if (celsius >= 0) return 70;
  return 40;
}

function scoreLowWind(kmh: number): number {
  if (kmh <= 20) return 100;
  if (kmh >= 45) return 0;
  return 100 - ((kmh - 20) / 25) * 100;
}

export function computeOutdoorSightseeingScore(day: DailyForecastSlice): number {
  return weightedScore(
    {
      rainSum: scoreRain(day.rainSum),
      sunshineDuration: scoreSunshine(day.sunshineDuration),
      temperature2mMax: scoreComfortMax(day.temperature2mMax),
      temperature2mMin: scoreComfortMin(day.temperature2mMin),
      windSpeed10mMax: scoreLowWind(day.windSpeed10mMax),
    },
    WEIGHTS,
  );
}