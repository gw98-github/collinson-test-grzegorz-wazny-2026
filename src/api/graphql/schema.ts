import { ACTIVITIES } from "../../domain/activity.constants.js";
import { geocoding } from "../../infrastructure/config/index.js";

const activityEnum = ACTIVITIES.join("\n    ");
const defaultSearchCount = geocoding.defaultResultCount;

export const typeDefs = /* GraphQL */ `
  enum Activity {
    ${activityEnum}
  }

  type DayScore {
    date: String!
    score: Int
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

  type PlaceRef {
    name: String!
    latitude: Float!
    longitude: Float!
  }

  input ForecastLocationInput {
    latitude: Float!
    longitude: Float!
  }

  type Query {
    health: String!
    searchLocations(name: String!, count: Int = ${defaultSearchCount}): [PlaceRef!]!
    activityRankings(location: ForecastLocationInput!): ActivityRankings!
  }
`;