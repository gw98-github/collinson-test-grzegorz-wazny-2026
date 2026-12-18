import type { Activity } from "./activity.types.js";

export type ActivityDayScore = {
  date: string;
  score: number | null;
};

export type ActivityRanking = {
  activity: Activity;
  location: string;
  days: ActivityDayScore[];
};

export type ActivityRankingsResult = {
  location: string;
  activities: ActivityRanking[];
};