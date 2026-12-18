import type { Activity } from "../domain/activity.js";
import type { DailyForecastSlice } from "../weather/daily-forecast.types.js";
import { weightedScoreFromFactors } from "./weighted-score.js";

// Template method: subclasses supply weights + normalized factors; base applies coverage + weighted average.
export abstract class ActivityScorerBase {
  abstract readonly activity: Activity;

  protected abstract readonly weights: Record<string, number>;

  protected abstract normalizeFactors(
    day: DailyForecastSlice,
  ): Record<string, number | null>;

  compute(day: DailyForecastSlice): number | null {
    return weightedScoreFromFactors(
      this.normalizeFactors(day),
      this.weights,
    );
  }
}