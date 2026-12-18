import type { ActivityScorer } from "../types/activity-scorer.types.js";
import type { DailyForecastSlice } from "../types/forecast.types.js";
import { clamp, factorScore, weightedScoreFromFactors } from "../scoring.utils.js";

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

const weights = {
  temperature2mMax: 0.16,
  temperature2mMin: 0.11,
  snowfallSum: 0.26,
  rainSum: 0.21,
  sunshineDuration: 0.05,
  windSpeed10mMax: 0.11,
  windGusts10mMax: 0.1,
};

function normalizeFactors(day: DailyForecastSlice): Record<string, number | null> {
  return {
    temperature2mMax: factorScore(day.temperature2mMax, scoreTemperatureMax),
    temperature2mMin: factorScore(day.temperature2mMin, scoreTemperatureMin),
    snowfallSum: factorScore(day.snowfallSum, scoreSnowfall),
    rainSum: factorScore(day.rainSum, scoreRain),
    sunshineDuration: factorScore(day.sunshineDuration, scoreSunshine),
    windSpeed10mMax: factorScore(day.windSpeed10mMax, scoreWind),
    windGusts10mMax: factorScore(day.windGusts10mMax, scoreGusts),
  };
}

export const skiingScorer: ActivityScorer = {
  activity: "SKIING",
  score(day) {
    return weightedScoreFromFactors(normalizeFactors(day), weights);
  },
};