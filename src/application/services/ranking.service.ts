import { getAllScorers } from "../../domain/activity-scorers.registry.js";
import type { ForecastLocation } from "../../domain/types/location.types.js";
import type { ActivityRankingsResult } from "../../domain/types/ranking.types.js";
import type { ForecastCacheService } from "./forecast-cache.service.js";

function formatForecastLocationLabel(location: ForecastLocation): string {
  return `${location.latitude},${location.longitude}`;
}

export async function getActivityRankings(
  location: ForecastLocation,
  forecastCache: ForecastCacheService,
): Promise<ActivityRankingsResult> {
  const forecast = await forecastCache.getDailyForecast(location);
  const locationLabel = formatForecastLocationLabel(location);

  const activities = getAllScorers().map((scorer) => ({
    activity: scorer.activity,
    location: locationLabel,
    days: forecast.map((day) => ({
      date: day.date,
      score: scorer.score(day),
    })),
  }));

  return {
    location: locationLabel,
    activities,
  };
}