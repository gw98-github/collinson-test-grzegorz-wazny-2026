import type { DailyForecastSlice } from "../weather/open-meteo.types.js";
import { clamp } from "./weighted-score.js";
import { computeOutdoorSightseeingScore } from "./outdoor-sightseeing.score.js";

// Indoor visits are most appealing when outdoor sightseeing would be poor (inverse of outdoor score).
export function computeIndoorSightseeingScore(day: DailyForecastSlice): number {
  return clamp(100 - computeOutdoorSightseeingScore(day));
}