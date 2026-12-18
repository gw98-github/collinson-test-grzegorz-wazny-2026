import type { Activity } from "./activity.types.js";
import type { DailyForecastSlice } from "./forecast.types.js";

export type ActivityScorer = {
  readonly activity: Activity;
  score(day: DailyForecastSlice): number | null;
};