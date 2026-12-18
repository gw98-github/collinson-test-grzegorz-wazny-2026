import type { FastifyInstance } from "fastify";
import mercurius from "mercurius";
import { env } from "../../infrastructure/config/index.js";
import { formatGraphqlErrors } from "./errors.js";
import { resolvers } from "./resolvers.js";
import { typeDefs } from "./schema.js";

export async function graphqlPlugin(app: FastifyInstance) {
  await app.register(mercurius, {
    schema: typeDefs,
    resolvers,
    graphiql: env.NODE_ENV === "development",
    errorFormatter: formatGraphqlErrors,
    context: (request) => ({
      forecastCache: request.server.forecastCache,
      weather: request.server.weather,
    }),
  });
}