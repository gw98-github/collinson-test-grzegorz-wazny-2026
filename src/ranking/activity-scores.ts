import type { Activity } from "../domain/activity.js";
import type { DailyForecastSlice } from "../weather/open-meteo.types.js";
import { computeIndoorSightseeingScore } from "./indoor-sightseeing.score.js";
import { computeOutdoorSightseeingScore } from "./outdoor-sightseeing.score.js";
import { computeSkiingScore } from "./skiing.score.js";
import { computeSurfingScore } from "./surfing.score.js";

const scorers: Record<Activity, (day: DailyForecastSlice) => number> = {
  SKIING: computeSkiingScore,
  SURFING: computeSurfingScore,
  OUTDOOR_SIGHTSEEING: computeOutdoorSightseeingScore,
  INDOOR_SIGHTSEEING: computeIndoorSightseeingScore,
};

export function computeActivityScore(
  activity: Activity,
  day: DailyForecastSlice,
): number {
  return scorers[activity](day);
}