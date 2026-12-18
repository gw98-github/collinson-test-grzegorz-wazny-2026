import type { ActivityRankingsResult } from "../domain/ranking.types.js";
import { getAllScorers } from "../activities/registry.js";
import { LONDON } from "../locations/london.js";
import { fetchDailyForecast } from "../weather/open-meteo.client.js";

export async function getActivityRankings(): Promise<ActivityRankingsResult> {
  const forecast = await fetchDailyForecast(LONDON);

  const activities = getAllScorers().map((scorer) => ({
    activity: scorer.activity,
    location: LONDON.name,
    days: forecast.map((day) => ({
      date: day.date,
      score: scorer.compute(day),
    })),
  }));

  return {
    location: LONDON.name,
    activities,
  };
}