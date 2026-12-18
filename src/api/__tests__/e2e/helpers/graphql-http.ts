import type { FastifyInstance } from "fastify";
import { buildApp, type BuildAppOptions } from "../../../app.js";

export async function createTestApp(
  options?: BuildAppOptions,
): Promise<FastifyInstance> {
  return buildApp(options);
}

export async function postGraphql(
  app: FastifyInstance,
  query: string,
  variables?: Record<string, unknown>,
) {
  return app.inject({
    method: "POST",
    url: "/graphql",
    headers: { "content-type": "application/json" },
    payload: { query, variables },
  });
}

export async function clearForecastTables(app: FastifyInstance): Promise<void> {
  await app.prisma.dailyForecast.deleteMany();
  await app.prisma.forecastLocation.deleteMany();
}