import Fastify from "fastify";
import { graphqlPlugin } from "./graphql/plugin.js";

export async function buildApp() {
  const app = Fastify({
    logger: true,
  });

  await app.register(graphqlPlugin);

  return app;
}