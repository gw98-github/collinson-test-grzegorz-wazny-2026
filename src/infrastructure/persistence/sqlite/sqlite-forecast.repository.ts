import type { PrismaClient } from "@prisma/client";
import type {
  ForecastBundle,
  ForecastRepository,
} from "../../../application/ports/forecast.repository.js";
import type { DailyForecastSlice } from "../../../domain/types/forecast.types.js";
import type { ForecastLocation } from "../../../domain/types/location.types.js";
import {
  fromDailyForecastSlice,
  toDailyForecastSlice,
} from "./sqlite-forecast.mapper.js";

export class SqliteForecastRepository implements ForecastRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findBundle(location: ForecastLocation): Promise<ForecastBundle | null> {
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
  }

  async upsertBundle(
    location: ForecastLocation,
    days: DailyForecastSlice[],
    fetchedAt: Date,
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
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
  }
}