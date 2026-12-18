import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { FastifyInstance } from "fastify";
import { forecastCleanup } from "../../../infrastructure/config/app.constants.js";
import {
  clearForecastTables,
  createTestApp,
} from "./helpers/graphql-http.js";
import {
  installOpenMeteoFetchMock,
  restoreFetchMock,
} from "./helpers/open-meteo-fetch-mock.js";

function cutoffDateForRetention(retentionDays: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - retentionDays);
  return d.toISOString().slice(0, 10);
}

describe("e2e lifecycle and forecast cleanup", () => {
  let app: FastifyInstance;

  beforeEach(() => {
    installOpenMeteoFetchMock();
  });

  afterEach(async () => {
    vi.useRealTimers();
    if (app) {
      await app.close();
    }
    restoreFetchMock();
  });

  it("runs cleanup on listen and disconnects Prisma on close", async () => {
    vi.useFakeTimers();
    app = await createTestApp({ enableForecastCleanupOnListen: true });

    const cutoff = cutoffDateForRetention(forecastCleanup.retentionDays);
    const locationRow = await app.prisma.forecastLocation.create({
      data: {
        latitude: 40.0,
        longitude: -74.0,
        fetchedAt: new Date("2026-01-01T00:00:00.000Z"),
      },
    });
    await app.prisma.dailyForecast.createMany({
      data: [
        { locationId: locationRow.id, date: "2020-01-01", rainSum: 1 },
        { locationId: locationRow.id, date: "2099-12-31", rainSum: 0 },
      ],
    });

    const infoSpy = vi.spyOn(app.log, "info");
    await app.listen({ port: 0, host: "127.0.0.1" });
    await vi.runOnlyPendingTimersAsync();

    const remainingAfterListen = await app.prisma.dailyForecast.findMany({
      where: { locationId: locationRow.id },
      orderBy: { date: "asc" },
    });
    expect(remainingAfterListen.map((r) => r.date)).toEqual(["2099-12-31"]);
    expect(
      infoSpy.mock.calls.some(([, message]) =>
        String(message).includes("Forecast cleanup completed"),
      ),
    ).toBe(true);
    const cleanupLog = infoSpy.mock.calls.find(([, message]) =>
      String(message).includes("Forecast cleanup completed"),
    )?.[0] as { deleted?: number; cutoffDate?: string; job?: string } | undefined;
    expect(cleanupLog?.job).toBe("forecast-cleanup");
    expect(cleanupLog?.cutoffDate).toBe(cutoff);
    expect(cleanupLog?.deleted).toBe(1);

    await app.prisma.dailyForecast.create({
      data: { locationId: locationRow.id, date: "2019-06-01", rainSum: 2 },
    });
    const intervalMs = forecastCleanup.intervalHours * 60 * 60 * 1000;
    await vi.advanceTimersByTimeAsync(intervalMs);
    await vi.runOnlyPendingTimersAsync();

    const remainingAfterInterval = await app.prisma.dailyForecast.findMany({
      where: { locationId: locationRow.id },
    });
    expect(remainingAfterInterval).toHaveLength(1);
    expect(remainingAfterInterval[0]?.date).toBe("2099-12-31");

    const locationStillThere = await app.prisma.forecastLocation.findUnique({
      where: { id: locationRow.id },
    });
    expect(locationStillThere).not.toBeNull();

    await clearForecastTables(app);
    const disconnectSpy = vi.spyOn(app.prisma, "$disconnect");
    await app.close();
    expect(disconnectSpy).toHaveBeenCalledOnce();
  });
});