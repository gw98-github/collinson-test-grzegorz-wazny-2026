import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { ACTIVITIES } from "../../../domain/activity.constants.js";
import {
  clearForecastTables,
  createTestApp,
  postGraphql,
} from "./helpers/graphql-http.js";
import {
  installOpenMeteoFetchMock,
  restoreFetchMock,
} from "./helpers/open-meteo-fetch-mock.js";

const location = { latitude: 52.23, longitude: 21.01 };
const expectedLocationLabel = "52.23,21.01";
const fixtureDates = [
  "2026-06-01",
  "2026-06-02",
  "2026-06-03",
  "2026-06-04",
  "2026-06-05",
  "2026-06-06",
  "2026-06-07",
];

const rankingsQuery = /* GraphQL */ `
  query Rankings($loc: ForecastLocationInput!) {
    activityRankings(location: $loc) {
      location
      activities {
        activity
        location
        days {
          date
          score
        }
      }
    }
  }
`;

function forecastFetchCalls(fetchMock: ReturnType<typeof installOpenMeteoFetchMock>) {
  return fetchMock.mock.calls.filter(([input]) =>
    String(input).includes("api.open-meteo.com/v1/forecast"),
  );
}

describe("e2e activity rankings and persistence", () => {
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

  it("scores activities, persists forecast rows, and serves cache on second request", async () => {
    const res1 = await postGraphql(app, rankingsQuery, { loc: location });
    expect(res1.statusCode).toBe(200);
    const body1 = res1.json() as {
      data?: {
        activityRankings: {
          location: string;
          activities: {
            activity: string;
            location: string;
            days: { date: string; score: number | null }[];
          }[];
        };
      };
      errors?: unknown[];
    };
    expect(body1.errors).toBeUndefined();
    const rankings = body1.data?.activityRankings;
    expect(rankings?.location).toBe(expectedLocationLabel);
    expect(rankings?.activities.map((a) => a.activity)).toEqual([...ACTIVITIES]);
    for (const activity of rankings?.activities ?? []) {
      expect(activity.location).toBe(expectedLocationLabel);
      expect(activity.days).toHaveLength(7);
      expect(activity.days.map((d) => d.date)).toEqual(fixtureDates);
      for (const day of activity.days) {
        expect(day.score === null || Number.isInteger(day.score)).toBe(true);
        if (day.score !== null) {
          expect(day.score).toBeGreaterThanOrEqual(0);
          expect(day.score).toBeLessThanOrEqual(100);
        }
      }
    }

    const locationRow = await app.prisma.forecastLocation.findFirst({
      where: { latitude: location.latitude, longitude: location.longitude },
    });
    expect(locationRow).not.toBeNull();
    const dailyRows = await app.prisma.dailyForecast.findMany({
      where: { locationId: locationRow!.id },
      orderBy: { date: "asc" },
    });
    expect(dailyRows).toHaveLength(7);
    expect(dailyRows.map((row) => row.date)).toEqual(fixtureDates);
    expect(forecastFetchCalls(fetchMock)).toHaveLength(1);

    const res2 = await postGraphql(app, rankingsQuery, { loc: location });
    expect(res2.statusCode).toBe(200);
    const body2 = res2.json() as typeof body1;
    expect(body2.errors).toBeUndefined();
    expect(body2.data?.activityRankings.location).toBe(expectedLocationLabel);
    expect(forecastFetchCalls(fetchMock)).toHaveLength(1);
  });

  it("returns WEATHER_PROVIDER_ERROR when forecast fetch fails with no cache", async () => {
    await app.close();
    restoreFetchMock();
    fetchMock = installOpenMeteoFetchMock({ forecastHttpStatus: 502 });
    app = await createTestApp();
    const res = await postGraphql(app, rankingsQuery, {
      loc: { latitude: 55.75, longitude: 37.62 },
    });

    expect(res.statusCode).toBe(502);
    const body = res.json() as {
      errors?: { extensions?: { code?: string } }[];
    };
    expect(body.errors?.[0]?.extensions?.code).toBe("WEATHER_PROVIDER_ERROR");
  });
});