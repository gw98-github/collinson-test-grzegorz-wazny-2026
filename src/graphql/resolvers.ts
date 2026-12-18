import { geocoding } from "../config/index.js";
import { getActivityRankings } from "../ranking/ranking.service.js";
import { searchLocations } from "../weather/location-search.service.js";
import type { GraphqlContext } from "./context.js";
import { parseGraphqlArgs } from "./validation/parse-args.js";
import {
  activityRankingsArgsSchema,
  searchLocationsArgsSchema,
} from "./validation/schemas.js";

export const resolvers = {
  Query: {
    health: () => "ok",
    searchLocations: (_root: unknown, args: unknown) => {
      const parsed = parseGraphqlArgs(searchLocationsArgsSchema, args);
      return searchLocations(
        parsed.name,
        parsed.count ?? geocoding.defaultResultCount,
      );
    },
    activityRankings: (
      _root: unknown,
      args: unknown,
      context: GraphqlContext,
    ) => {
      const parsed = parseGraphqlArgs(activityRankingsArgsSchema, args);
      return getActivityRankings(parsed.location, context.forecastCache);
    },
  },
};