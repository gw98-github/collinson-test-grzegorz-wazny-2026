import { ACTIVITIES } from "../domain/activity.js";
import type { ActivityRankingsResult } from "../domain/ranking.types.js";
import { LONDON } from "../locations/london.js";
import { fetchDailyForecast } from "../weather/open-meteo.client.js";
import { computeActivityScore } from "./activity-scores.js";

export async function getActivityRankings(): Promise<ActivityRankingsResult> {
  const forecast = await fetchDailyForecast(LONDON);

  const activities = ACTIVITIES.map((activity) => ({
    activity,
    location: LONDON.name,
    days: forecast.map((day) => ({
      date: day.date,
      score: computeActivityScore(activity, day),
    })),
  }));

  return {
    location: LONDON.name,
    activities,
  };
}