import type { ActivityScorer } from "../types/activity-scorer.types.js";
import type { DailyForecastSlice } from "../types/forecast.types.js";
import { clamp, factorScore, weightedScoreFromFactors } from "../scoring.utils.js";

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

const weights = {
  rainSum: 0.25,
  sunshineDuration: 0.3,
  temperature2mMax: 0.2,
  temperature2mMin: 0.1,
  windSpeed10mMax: 0.15,
};

function normalizeFactors(day: DailyForecastSlice): Record<string, number | null> {
  return {
    rainSum: factorScore(day.rainSum, scoreRain),
    sunshineDuration: factorScore(day.sunshineDuration, scoreSunshine),
    temperature2mMax: factorScore(day.temperature2mMax, scoreComfortMax),
    temperature2mMin: factorScore(day.temperature2mMin, scoreComfortMin),
    windSpeed10mMax: factorScore(day.windSpeed10mMax, scoreLowWind),
  };
}

export const outdoorSightseeingScorer: ActivityScorer = {
  activity: "OUTDOOR_SIGHTSEEING",
  score(day) {
    return weightedScoreFromFactors(normalizeFactors(day), weights);
  },
};