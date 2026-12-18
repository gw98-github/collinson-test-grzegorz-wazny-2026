import type { Prisma, PrismaClient } from "@prisma/client";
import {
  PersistenceError,
  runPersistence,
} from "../../../application/errors/persistence.error.js";
import type {
  ForecastBundle,
  ForecastRepository,
} from "../../../application/ports/forecast.repository.js";
import type { DailyForecastSlice } from "../../../domain/types/forecast.types.js";
import type { ForecastLocation } from "../../../domain/types/location.types.js";
import {
  assertIsoCalendarDate,
  assertValidForecastDays,
} from "./forecast-persistence.validation.js";
import {
  fromDailyForecastSlice,
  toDailyForecastSlice,
} from "./sqlite-forecast.mapper.js";

export class SqliteForecastRepository implements ForecastRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findBundle(location: ForecastLocation): Promise<ForecastBundle | null> {
    return runPersistence("findBundle", async () => {
      const row = await this.prisma.forecastLocation.findUnique({
        where: {
          latitude_longitude: {
            latitude: location.latitude,
            longitude: location.longitude,
          },
        },
        include: {
          dailyForecasts: { orderBy: { date: "asc" } },
        },
      });

      if (!row || row.dailyForecasts.length === 0) {
        return null;
      }

      return {
        fetchedAt: row.fetchedAt,
        days: row.dailyForecasts.map(toDailyForecastSlice),
      };
    });
  }

  async upsertBundle(
    location: ForecastLocation,
    days: DailyForecastSlice[],
    fetchedAt: Date,
  ): Promise<void> {
    if (Number.isNaN(fetchedAt.getTime())) {
      throw new PersistenceError(
        "upsertBundle",
        undefined,
        "fetchedAt must be a valid Date",
      );
    }
    assertValidForecastDays(days);

    await runPersistence("upsertBundle", async () => {
      await this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
        const locationRow = await tx.forecastLocation.upsert({
          where: {
            latitude_longitude: {
              latitude: location.latitude,
              longitude: location.longitude,
            },
          },
          create: {
            latitude: location.latitude,
            longitude: location.longitude,
            fetchedAt,
          },
          update: { fetchedAt },
        });

        await tx.dailyForecast.deleteMany({
          where: { locationId: locationRow.id },
        });

        if (days.length > 0) {
          await tx.dailyForecast.createMany({
            data: days.map((day) => ({
              locationId: locationRow.id,
              ...fromDailyForecastSlice(day),
            })),
          });
        }
      });
    });
  }

  async deleteDailyForecastsBefore(cutoffDate: string): Promise<number> {
    assertIsoCalendarDate(cutoffDate, "deleteDailyForecastsBefore");

    return runPersistence("deleteDailyForecastsBefore", async () => {
      const result = await this.prisma.dailyForecast.deleteMany({
        where: { date: { lt: cutoffDate } },
      });
      return result.count;
    });
  }
}
