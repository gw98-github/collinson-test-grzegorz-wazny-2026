import { getActivityRankings } from "../../application/services/ranking.service.js";
import { searchLocations } from "../../application/services/location-search.service.js";
import { geocoding } from "../../infrastructure/config/index.js";
import type { GraphqlContext } from "./context.js";
import { parseGraphqlArgs } from "./validation/parse-args.js";
import {
  activityRankingsArgsSchema,
  searchLocationsArgsSchema,
} from "./validation/schemas.js";

export const resolvers = {
  Query: {
    health: () => "ok",
    searchLocations: (
      _root: unknown,
      args: unknown,
      context: GraphqlContext,
    ) => {
      const parsed = parseGraphqlArgs(searchLocationsArgsSchema, args);
      return searchLocations(
        context.weather,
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