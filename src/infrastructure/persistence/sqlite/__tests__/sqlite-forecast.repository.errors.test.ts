import { describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "@prisma/client";
import { PersistenceError } from "../../../../application/errors/persistence.error.js";
import type { DailyForecastSlice } from "../../../../domain/types/forecast.types.js";
import { SqliteForecastRepository } from "../sqlite-forecast.repository.js";

const location = { latitude: 50.06, longitude: 19.94 };
const day: DailyForecastSlice = {
  date: "2026-07-01",
  temperature2mMax: 25,
  temperature2mMin: 15,
  snowfallSum: null,
  rainSum: 1,
  sunshineDuration: 7200,
  windSpeed10mMax: 12,
  windGusts10mMax: 20,
};

function repoWithPrisma(prisma: Partial<PrismaClient>): SqliteForecastRepository {
  return new SqliteForecastRepository(prisma as PrismaClient);
}

describe("SqliteForecastRepository persistence errors", () => {
  it("wraps Prisma failures on findBundle", async () => {
    const prisma = {
      forecastLocation: {
        findUnique: vi.fn().mockRejectedValue(new Error("disk I/O error")),
      },
    };
    const repo = repoWithPrisma(prisma);

    await expect(repo.findBundle(location)).rejects.toSatisfy((err: unknown) => {
      expect(err).toBeInstanceOf(PersistenceError);
      const persistenceErr = err as PersistenceError;
      expect(persistenceErr.operation).toBe("findBundle");
      expect(persistenceErr.code).toBe("PERSISTENCE_ERROR");
      expect(persistenceErr.cause).toEqual(new Error("disk I/O error"));
      return true;
    });
  });

  it("rejects duplicate forecast dates before touching the database", async () => {
    const transaction = vi.fn();
    const prisma = { $transaction: transaction };
    const repo = repoWithPrisma(prisma);
    const fetchedAt = new Date("2026-06-15T12:00:00.000Z");

    await expect(
      repo.upsertBundle(
        location,
        [day, { ...day }],
        fetchedAt,
      ),
    ).rejects.toMatchObject({
      operation: "upsertBundle",
      detail: "duplicate forecast date 2026-07-01",
    });
    expect(transaction).not.toHaveBeenCalled();
  });

  it("rejects invalid forecast date strings", async () => {
    const prisma = { $transaction: vi.fn() };
    const repo = repoWithPrisma(prisma);

    await expect(
      repo.upsertBundle(
        location,
        [{ ...day, date: "not-a-date" }],
        new Date(),
      ),
    ).rejects.toBeInstanceOf(PersistenceError);
  });

  it("rejects invalid fetchedAt", async () => {
    const prisma = { $transaction: vi.fn() };
    const repo = repoWithPrisma(prisma);

    await expect(
      repo.upsertBundle(location, [day], new Date("invalid")),
    ).rejects.toMatchObject({
      operation: "upsertBundle",
      detail: "fetchedAt must be a valid Date",
    });
  });

  it("wraps Prisma failures on upsertBundle", async () => {
    const prisma = {
      $transaction: vi.fn().mockRejectedValue(new Error("transaction rolled back")),
    };
    const repo = repoWithPrisma(prisma);

    await expect(
      repo.upsertBundle(location, [day], new Date("2026-06-15T12:00:00.000Z")),
    ).rejects.toMatchObject({
      operation: "upsertBundle",
    });
  });

  it("rejects invalid cutoff date for cleanup", async () => {
    const prisma = {
      dailyForecast: { deleteMany: vi.fn() },
    };
    const repo = repoWithPrisma(prisma);

    await expect(repo.deleteDailyForecastsBefore("2026/06/01")).rejects.toMatchObject(
      {
        operation: "deleteDailyForecastsBefore",
      },
    );
    expect(prisma.dailyForecast.deleteMany).not.toHaveBeenCalled();
  });

  it("wraps Prisma failures on deleteDailyForecastsBefore", async () => {
    const prisma = {
      dailyForecast: {
        deleteMany: vi.fn().mockRejectedValue(new Error("locked")),
      },
    };
    const repo = repoWithPrisma(prisma);

    await expect(
      repo.deleteDailyForecastsBefore("2026-06-01"),
    ).rejects.toMatchObject({
      operation: "deleteDailyForecastsBefore",
    });
  });
});