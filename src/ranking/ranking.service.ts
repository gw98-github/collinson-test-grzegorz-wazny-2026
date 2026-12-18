import type { ActivityRankingsResult } from "../domain/ranking.types.js";
import type { ForecastLocation } from "../domain/forecast-location.js";
import { getAllScorers } from "../activities/registry.js";
import { weatherProviderChain } from "../weather/providers/provider-chain.js";

function formatForecastLocationLabel(location: ForecastLocation): string {
  return `${location.latitude},${location.longitude}`;
}

export async function getActivityRankings(
  location: ForecastLocation,
): Promise<ActivityRankingsResult> {
  const forecast = await weatherProviderChain.fetchDailyForecast(location);
  const locationLabel = formatForecastLocationLabel(location);

  const activities = getAllScorers().map((scorer) => ({
    activity: scorer.activity,
    location: locationLabel,
    days: forecast.map((day) => ({
      date: day.date,
      score: scorer.compute(day),
    })),
  }));

  return {
    location: locationLabel,
    activities,
  };
}