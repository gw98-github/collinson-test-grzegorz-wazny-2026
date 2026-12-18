import type { Activity } from "../domain/activity.js";
import type { ActivityScorerBase } from "./activity-scorer.base.js";
import { IndoorSightseeingScorer } from "./scorers/indoor-sightseeing.scorer.js";
import { OutdoorSightseeingScorer } from "./scorers/outdoor-sightseeing.scorer.js";
import { SkiingScorer } from "./scorers/skiing.scorer.js";
import { SurfingScorer } from "./scorers/surfing.scorer.js";

// New activities: add class here and register in ACTIVITIES (GraphQL enum).
const outdoorScorer = new OutdoorSightseeingScorer();

const scorersInOrder: ActivityScorerBase[] = [
  new SkiingScorer(),
  new SurfingScorer(),
  outdoorScorer,
  new IndoorSightseeingScorer(outdoorScorer),
];

const byActivity = new Map<Activity, ActivityScorerBase>(
  scorersInOrder.map((scorer) => [scorer.activity, scorer]),
);

export function getAllScorers(): readonly ActivityScorerBase[] {
  return scorersInOrder;
}

export function getScorer(activity: Activity): ActivityScorerBase {
  const scorer = byActivity.get(activity);
  if (!scorer) {
    throw new Error(`No scorer registered for activity: ${activity}`);
  }
  return scorer;
}