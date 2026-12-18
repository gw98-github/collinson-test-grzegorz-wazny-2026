import type { Activity } from "../domain/activity.js";
import type { DailyForecastSlice } from "../weather/daily-forecast.types.js";
import { getScorer } from "./registry.js";

export function computeActivityScore(
  activity: Activity,
  day: DailyForecastSlice,
): number | null {
  return getScorer(activity).compute(day);
}