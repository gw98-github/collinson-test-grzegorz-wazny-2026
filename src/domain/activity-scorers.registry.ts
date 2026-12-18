import type { Activity } from "./types/activity.types.js";
import type { ActivityScorer } from "./types/activity-scorer.types.js";
import { indoorSightseeingScorer } from "./scorers/indoor-sightseeing.scorer.js";
import { outdoorSightseeingScorer } from "./scorers/outdoor-sightseeing.scorer.js";
import { skiingScorer } from "./scorers/skiing.scorer.js";
import { surfingScorer } from "./scorers/surfing.scorer.js";

const scorersInOrder: ActivityScorer[] = [
  skiingScorer,
  surfingScorer,
  outdoorSightseeingScorer,
  indoorSightseeingScorer,
];

const byActivity = new Map<Activity, ActivityScorer>(
  scorersInOrder.map((scorer) => [scorer.activity, scorer]),
);

export function getAllScorers(): readonly ActivityScorer[] {
  return scorersInOrder;
}

export function getScorer(activity: Activity): ActivityScorer {
  const scorer = byActivity.get(activity);
  if (!scorer) {
    throw new Error(`No scorer registered for activity: ${activity}`);
  }
  return scorer;
}