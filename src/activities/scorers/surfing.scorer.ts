import type { DailyForecastSlice } from "../../weather/daily-forecast.types.js";
import { ActivityScorerBase } from "../activity-scorer.base.js";
import { clamp, factorScore } from "../weighted-score.js";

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

export class SurfingScorer extends ActivityScorerBase {
  readonly activity = "SURFING" as const;

  protected readonly weights = {
    windSpeed10mMax: 0.35,
    windGusts10mMax: 0.15,
    rainSum: 0.25,
    temperature2mMax: 0.15,
    sunshineDuration: 0.1,
  };

  protected normalizeFactors(day: DailyForecastSlice): Record<string, number | null> {
    return {
      windSpeed10mMax: factorScore(day.windSpeed10mMax, scoreSurfWind),
      windGusts10mMax: factorScore(day.windGusts10mMax, scoreGusts),
      rainSum: factorScore(day.rainSum, scoreRain),
      temperature2mMax: factorScore(day.temperature2mMax, scoreMildAir),
      sunshineDuration: factorScore(day.sunshineDuration, scoreSunshine),
    };
  }
}