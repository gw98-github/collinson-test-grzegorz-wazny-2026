import { afterEach, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../../app.js";

async function postGraphql(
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

describe("GraphQL HTTP validation", () => {
  let app: FastifyInstance;

  afterEach(async () => {
    if (app) {
      await app.close();
    }
  });

  it("returns schema validation text when a required argument is missing", async () => {
    app = await buildApp();
    const res = await postGraphql(
      app,
      "query { activityRankings { location activities { activity } } }",
    );

    expect(res.statusCode).toBe(400);
    const body = res.json() as { errors: { message: string }[] };
    expect(body.errors[0].message).not.toBe("Graphql validation error");
    expect(body.errors[0].message).toMatch(/location/i);
    expect(body.errors[0].message).toMatch(/required/i);
  });

  it("returns schema validation text for an invalid query field", async () => {
    app = await buildApp();
    const res = await postGraphql(app, "query { notARealField }");

    expect(res.statusCode).toBe(400);
    const body = res.json() as { errors: { message: string }[] };
    expect(body.errors[0].message).toMatch(/Cannot query field/);
  });

  it("returns Zod BAD_USER_INPUT for invalid resolver arguments", async () => {
    app = await buildApp();
    const res = await postGraphql(
      app,
      `query ($loc: ForecastLocationInput!) {
        activityRankings(location: $loc) { location }
      }`,
      { loc: { latitude: 999, longitude: 0 } },
    );

    expect(res.statusCode).toBe(400);
    const body = res.json() as {
      errors: { message: string; extensions?: { code?: string } }[];
    };
    expect(body.errors[0].extensions?.code).toBe("BAD_USER_INPUT");
  });
});