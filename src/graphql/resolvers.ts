import { getActivityRankings } from "../ranking/ranking.service.js";

export const resolvers = {
  Query: {
    health: () => "ok",
    activityRankings: () => getActivityRankings(),
  },
};