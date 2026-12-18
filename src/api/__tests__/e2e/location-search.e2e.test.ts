import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { geocoding } from "../../../infrastructure/config/index.js";
import {
  clearForecastTables,
  createTestApp,
  postGraphql,
} from "./helpers/graphql-http.js";
import {
  installOpenMeteoFetchMock,
  restoreFetchMock,
} from "./helpers/open-meteo-fetch-mock.js";

const searchQuery = /* GraphQL */ `
  query Search($name: String!, $count: Int) {
    searchLocations(name: $name, count: $count) {
      name
      latitude
      longitude
    }
  }
`;

describe("e2e location search", () => {
  let app: FastifyInstance;
  let fetchMock: ReturnType<typeof installOpenMeteoFetchMock>;

  beforeEach(async () => {
    fetchMock = installOpenMeteoFetchMock();
    app = await createTestApp();
  });

  afterEach(async () => {
    await clearForecastTables(app);
    await app.close();
    restoreFetchMock();
  });

  it("returns mapped places through GraphQL, gateway, and geocoding mapper", async () => {
    const res = await postGraphql(app, searchQuery, {
      name: "Warsaw",
      count: 5,
    });

    expect(res.statusCode).toBe(200);
    const body = res.json() as {
      data?: {
        searchLocations: { name: string; latitude: number; longitude: number }[];
      };
      errors?: unknown[];
    };
    expect(body.errors).toBeUndefined();
    const places = body.data?.searchLocations ?? [];
    expect(places.length).toBe(2);
    expect(places.length).toBeLessThanOrEqual(5);
    expect(places.map((p) => p.name)).toEqual([
      "Warsaw, Poland",
      "Warsaw, Poland, Masovian Voivodeship",
    ]);

    const geocodingCalls = fetchMock.mock.calls.filter(([input]) => {
      const url = typeof input === "string" ? input : String(input);
      return url.includes("geocoding-api.open-meteo.com");
    });
    expect(geocodingCalls).toHaveLength(1);
    const geocodingUrl = new URL(String(geocodingCalls[0]?.[0]));
    expect(geocodingUrl.searchParams.get("name")).toBe("Warsaw");
    expect(geocodingUrl.searchParams.get("count")).toBe(
      String(geocoding.providerFetchCount),
    );
  });

  it("returns empty list for whitespace-only name without calling geocoding", async () => {
    const res = await postGraphql(app, searchQuery, { name: "   ", count: 5 });

    expect(res.statusCode).toBe(200);
    const body = res.json() as {
      data?: { searchLocations: unknown[] };
    };
    expect(body.data?.searchLocations).toEqual([]);
    const geocodingCalls = fetchMock.mock.calls.filter(([input]) =>
      String(input).includes("geocoding-api.open-meteo.com"),
    );
    expect(geocodingCalls).toHaveLength(0);
  });
});