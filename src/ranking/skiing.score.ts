import type { DailyForecastSlice } from "../weather/open-meteo.types.js";
import { clamp, weightedScore } from "./weighted-score.js";

// Each factor is normalized to 0–100 (cold, snow, dry, low wind suit skiing), then combined by weight.
const WEIGHTS = {
  temperature2mMax: 0.16,
  temperature2mMin: 0.11,
  snowfallSum: 0.26,
  rainSum: 0.21,
  sunshineDuration: 0.05,
  windSpeed10mMax: 0.11,
  windGusts10mMax: 0.1,
} as const;

function scoreTemperatureMax(celsius: number): number {
  if (celsius <= 0) return 100;
  if (celsius <= 3) return 100 - celsius * 10;
  if (celsius <= 8) return 70 - (celsius - 3) * 14;
  return clamp(10 - (celsius - 8) * 5);
}

function scoreTemperatureMin(celsius: number): number {
  if (celsius <= -2) return 100;
  if (celsius <= 3) return 100 - (celsius + 2) * 8;
  return clamp(60 - (celsius - 3) * 15);
}

function scoreSnowfall(cm: number): number {
  if (cm <= 0) return 20;
  if (cm >= 15) return 100;
  return 20 + (cm / 15) * 80;
}

function scoreRain(mm: number): number {
  if (mm <= 0) return 100;
  if (mm >= 10) return 0;
  return 100 - mm * 10;
}

function scoreSunshine(seconds: number): number {
  const hours = seconds / 3600;
  if (hours < 1) return 50;
  if (hours <= 6) return 70;
  return 60;
}

function scoreWind(kmh: number): number {
  if (kmh <= 15) return 100;
  if (kmh >= 50) return 0;
  return 100 - ((kmh - 15) / 35) * 100;
}

function scoreGusts(kmh: number): number {
  if (kmh <= 25) return 100;
  if (kmh >= 70) return 0;
  return 100 - ((kmh - 25) / 45) * 100;
}

export function computeSkiingScore(day: DailyForecastSlice): number {
  return weightedScore(
    {
      temperature2mMax: scoreTemperatureMax(day.temperature2mMax),
      temperature2mMin: scoreTemperatureMin(day.temperature2mMin),
      snowfallSum: scoreSnowfall(day.snowfallSum),
      rainSum: scoreRain(day.rainSum),
      sunshineDuration: scoreSunshine(day.sunshineDuration),
      windSpeed10mMax: scoreWind(day.windSpeed10mMax),
      windGusts10mMax: scoreGusts(day.windGusts10mMax),
    },
    WEIGHTS,
  );
}