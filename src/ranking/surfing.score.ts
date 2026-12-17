import type { DailyForecastSlice } from "../weather/open-meteo.types.js";
import { clamp, weightedScore } from "./weighted-score.js";

// No marine API in MVP: wind band + dry/calm day proxy surfability (onshore wind at land coords is approximate).
const WEIGHTS = {
  windSpeed10mMax: 0.35,
  windGusts10mMax: 0.15,
  rainSum: 0.25,
  temperature2mMax: 0.15,
  sunshineDuration: 0.1,
} as const;

function scoreSurfWind(kmh: number): number {
  if (kmh < 8) return 30;
  if (kmh <= 25) return 100;
  if (kmh <= 40) return 70;
  return clamp(70 - (kmh - 40) * 3);
}

function scoreGusts(kmh: number): number {
  if (kmh <= 35) return 100;
  if (kmh >= 65) return 0;
  return 100 - ((kmh - 35) / 30) * 100;
}

function scoreRain(mm: number): number {
  if (mm <= 0) return 100;
  if (mm >= 8) return 0;
  return 100 - mm * 12.5;
}

function scoreMildAir(celsius: number): number {
  if (celsius >= 8 && celsius <= 18) return 100;
  if (celsius >= 4 && celsius <= 22) return 70;
  return 40;
}

function scoreSunshine(seconds: number): number {
  const hours = seconds / 3600;
  if (hours >= 2 && hours <= 8) return 90;
  if (hours < 1) return 50;
  return 70;
}

export function computeSurfingScore(day: DailyForecastSlice): number {
  return weightedScore(
    {
      windSpeed10mMax: scoreSurfWind(day.windSpeed10mMax),
      windGusts10mMax: scoreGusts(day.windGusts10mMax),
      rainSum: scoreRain(day.rainSum),
      temperature2mMax: scoreMildAir(day.temperature2mMax),
      sunshineDuration: scoreSunshine(day.sunshineDuration),
    },
    WEIGHTS,
  );
}