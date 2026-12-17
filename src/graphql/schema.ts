import { ACTIVITIES } from "../domain/activity.js";

const activityEnum = ACTIVITIES.join("\n    ");

export const typeDefs = /* GraphQL */ `
  enum Activity {
    ${activityEnum}
  }

  type DayScore {
    date: String!
    score: Float!
  }

  type ActivityRanking {
    activity: Activity!
    location: String!
    days: [DayScore!]!
  }

  type ActivityRankings {
    location: String!
    activities: [ActivityRanking!]!
  }

  type Query {
    health: String!
    activityRankings: ActivityRankings!
  }
`;