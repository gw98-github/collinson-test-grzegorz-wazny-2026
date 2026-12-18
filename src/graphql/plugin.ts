import type { FastifyInstance } from "fastify";
import mercurius from "mercurius";
import { env } from "../config/env.js";
import { formatGraphqlErrors } from "./errors.js";
import { resolvers } from "./resolvers.js";
import { typeDefs } from "./schema.js";

export async function graphqlPlugin(app: FastifyInstance) {
  await app.register(mercurius, {
    schema: typeDefs,
    resolvers,
    graphiql: env.NODE_ENV === "development",
    errorFormatter: formatGraphqlErrors,
  });
}