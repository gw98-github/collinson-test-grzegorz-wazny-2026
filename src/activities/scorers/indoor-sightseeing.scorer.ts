import type { DailyForecastSlice } from "../../weather/daily-forecast.types.js";
import { ActivityScorerBase } from "../activity-scorer.base.js";
import { clamp } from "../weighted-score.js";
import type { OutdoorSightseeingScorer } from "./outdoor-sightseeing.scorer.js";

export class IndoorSightseeingScorer extends ActivityScorerBase {
  readonly activity = "INDOOR_SIGHTSEEING" as const;

  protected readonly weights = {};

  constructor(private readonly outdoor: OutdoorSightseeingScorer) {
    super();
  }

  protected normalizeFactors(_day: DailyForecastSlice): Record<string, number | null> {
    return {};
  }

  compute(day: DailyForecastSlice): number | null {
    const outdoor = this.outdoor.compute(day);
    if (outdoor === null) return null;
    return Math.round(clamp(100 - outdoor));
  }
}