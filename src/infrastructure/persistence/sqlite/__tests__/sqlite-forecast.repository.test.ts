import { afterEach, describe, expect, it } from "vitest";
import type { DailyForecastSlice } from "../../../../domain/types/forecast.types.js";
import { createPrismaClient } from "../database.js";
import { SqliteForecastRepository } from "../sqlite-forecast.repository.js";

const location = { latitude: 52.23, longitude: 21.01 };
const days: DailyForecastSlice[] = [
  {
    date: "2026-07-01",
    temperature2mMax: 25,
    temperature2mMin: 15,
    snowfallSum: null,
    rainSum: 1,
    sunshineDuration: 7200,
    windSpeed10mMax: 12,
    windGusts10mMax: 20,
  },
];

describe("SqliteForecastRepository", () => {
  const prisma = createPrismaClient();
  const repo = new SqliteForecastRepository(prisma);

  afterEach(async () => {
    await prisma.dailyForecast.deleteMany();
    await prisma.forecastLocation.deleteMany();
  });

  it("upserts and reads a forecast bundle", async () => {
    const fetchedAt = new Date("2026-06-15T12:00:00.000Z");
    await repo.upsertBundle(location, days, fetchedAt);

    const bundle = await repo.findBundle(location);

    expect(bundle?.fetchedAt.toISOString()).toBe(fetchedAt.toISOString());
    expect(bundle?.days).toEqual(days);
  });
});