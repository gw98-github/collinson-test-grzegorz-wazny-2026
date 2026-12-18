import { describe, expect, it, vi } from "vitest";
import type {
  ForecastBundle,
  ForecastRepository,
} from "../../ports/forecast.repository.js";
import type { DailyForecastSlice } from "../../../domain/types/forecast.types.js";
import type { ForecastLocation } from "../../../domain/types/location.types.js";
import { PersistenceError } from "../../errors/persistence.error.js";
import { WeatherProviderError } from "../../errors/weather-provider.error.js";
import { ForecastCacheService } from "../forecast-cache.service.js";

const location = { latitude: 51.5, longitude: -0.12 };
function forecastProviderError502(): WeatherProviderError {
  return new WeatherProviderError(
    "open-meteo",
    "forecast",
    502,
    "Bad Gateway",
  );
}

const sampleDay: DailyForecastSlice = {
  date: "2026-06-01",
  temperature2mMax: 18,
  temperature2mMin: 10,
  snowfallSum: 0,
  rainSum: 0,
  sunshineDuration: 3600,
  windSpeed10mMax: 10,
  windGusts10mMax: 15,
};

function locationKey(loc: ForecastLocation): string {
  return `${loc.latitude}:${loc.longitude}`;
}

function createForecastRepositoryStub(): ForecastRepository & {
  store: Map<string, ForecastBundle>;
} {
  const store = new Map<string, ForecastBundle>();
  return {
    store,
    async findBundle(loc) {
      const bundle = store.get(locationKey(loc));
      if (!bundle) return null;
      return {
        fetchedAt: bundle.fetchedAt,
        days: bundle.days.map((day) => ({ ...day })),
      };
    },
    async upsertBundle(loc, days, fetchedAt) {
      store.set(locationKey(loc), {
        fetchedAt,
        days: days.map((day) => ({ ...day })),
      });
    },
    async deleteDailyForecastsBefore() {
      return 0;
    },
  };
}

describe("ForecastCacheService", () => {
  it("fetches and stores on cache miss", async () => {
    const provider = {
      fetchDailyForecast: vi.fn(async () => [sampleDay]),
    };
    const repo = createForecastRepositoryStub();
    const service = new ForecastCacheService(provider, repo, 6 * 60 * 60 * 1000);

    const days = await service.getDailyForecast(location);

    expect(days).toEqual([sampleDay]);
    expect(provider.fetchDailyForecast).toHaveBeenCalledOnce();
    const cached = await repo.findBundle(location);
    expect(cached?.days).toEqual([sampleDay]);
  });

  it("returns fresh cache without calling the provider", async () => {
    const provider = {
      fetchDailyForecast: vi.fn(async () => [sampleDay]),
    };
    const repo = createForecastRepositoryStub();
    const service = new ForecastCacheService(provider, repo, 6 * 60 * 60 * 1000);

    await service.getDailyForecast(location);
    await service.getDailyForecast(location);

    expect(provider.fetchDailyForecast).toHaveBeenCalledOnce();
  });

  it("refreshes when cache is stale", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T12:00:00Z"));

    const provider = {
      fetchDailyForecast: vi
        .fn()
        .mockResolvedValueOnce([sampleDay])
        .mockResolvedValueOnce([{ ...sampleDay, date: "2026-06-02" }]),
    };
    const repo = createForecastRepositoryStub();
    const ttlMs = 6 * 60 * 60 * 1000;
    const service = new ForecastCacheService(provider, repo, ttlMs);

    await service.getDailyForecast(location);
    vi.advanceTimersByTime(ttlMs + 1);
    const days = await service.getDailyForecast(location);

    expect(days[0]?.date).toBe("2026-06-02");
    expect(provider.fetchDailyForecast).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
  });

  it("returns stale data when refresh fails", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T12:00:00Z"));

    const provider = {
      fetchDailyForecast: vi
        .fn()
        .mockResolvedValueOnce([sampleDay])
        .mockRejectedValueOnce(forecastProviderError502()),
    };
    const repo = createForecastRepositoryStub();
    const ttlMs = 6 * 60 * 60 * 1000;
    const service = new ForecastCacheService(provider, repo, ttlMs);

    await service.getDailyForecast(location);
    vi.advanceTimersByTime(ttlMs + 1);
    const days = await service.getDailyForecast(location);

    expect(days).toEqual([sampleDay]);
    vi.useRealTimers();
  });

  it("rethrows when refresh fails and no cache exists", async () => {
    const error = forecastProviderError502();
    const provider = {
      fetchDailyForecast: vi.fn(async () => {
        throw error;
      }),
    };
    const repo = createForecastRepositoryStub();
    const service = new ForecastCacheService(provider, repo, 6 * 60 * 60 * 1000);

    await expect(service.getDailyForecast(location)).rejects.toBe(error);
  });

  it("returns stale data when persistence upsert fails after fetch", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T12:00:00Z"));

    const provider = {
      fetchDailyForecast: vi
        .fn()
        .mockResolvedValueOnce([sampleDay])
        .mockResolvedValueOnce([{ ...sampleDay, date: "2026-06-02" }]),
    };
    const repo = createForecastRepositoryStub();
    const ttlMs = 6 * 60 * 60 * 1000;
    const service = new ForecastCacheService(provider, repo, ttlMs);

    await service.getDailyForecast(location);
    vi.spyOn(repo, "upsertBundle").mockRejectedValueOnce(
      new PersistenceError("upsertBundle", new Error("locked")),
    );
    vi.advanceTimersByTime(ttlMs + 1);
    const days = await service.getDailyForecast(location);

    expect(days).toEqual([sampleDay]);
    vi.useRealTimers();
  });

  it("rethrows PersistenceError when cache read fails and no stale bundle", async () => {
    const readError = new PersistenceError(
      "findBundle",
      new Error("disk I/O error"),
    );
    const repo = createForecastRepositoryStub();
    vi.spyOn(repo, "findBundle").mockRejectedValue(readError);
    const provider = {
      fetchDailyForecast: vi.fn(async () => [sampleDay]),
    };
    const service = new ForecastCacheService(provider, repo, 6 * 60 * 60 * 1000);

    await expect(service.getDailyForecast(location)).rejects.toBe(readError);
    expect(provider.fetchDailyForecast).not.toHaveBeenCalled();
  });
});