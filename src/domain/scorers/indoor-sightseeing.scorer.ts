import type { ActivityScorer } from "../types/activity-scorer.types.js";
import type { DailyForecastSlice } from "../types/forecast.types.js";
import { clamp } from "../scoring.utils.js";
import { outdoorSightseeingScorer } from "./outdoor-sightseeing.scorer.js";

export function createIndoorSightseeingScorer(
  outdoorScorer: Pick<ActivityScorer, "score">,
): ActivityScorer {
  return {
    activity: "INDOOR_SIGHTSEEING",
    score(day: DailyForecastSlice): number | null {
      const outdoorScore = outdoorScorer.score(day);
      if (outdoorScore === null) return null;
      return Math.round(clamp(100 - outdoorScore));
    },
  };
}

export const indoorSightseeingScorer = createIndoorSightseeingScorer(
  outdoorSightseeingScorer,
);