import { afterEach, describe, expect, it, vi } from "vitest";
import type { ForecastRepository } from "../../ports/forecast.repository.js";
import { ForecastCleanupJob } from "../forecast-cleanup.job.js";

function createRepositoryMock(): Pick<
  ForecastRepository,
  "deleteDailyForecastsBefore"
> {
  return {
    deleteDailyForecastsBefore: vi.fn(async () => 0),
  };
}

describe("ForecastCleanupJob", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("runs immediately on start with retention cutoff in UTC", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-15T12:00:00.000Z"));

    const repository = createRepositoryMock();
    const job = new ForecastCleanupJob(
      repository,
      { intervalHours: 24, retentionDays: 2 },
    );

    job.start();
    await vi.waitFor(() => {
      expect(repository.deleteDailyForecastsBefore).toHaveBeenCalledWith(
        "2026-01-13",
      );
    });

    job.stop();
  });

  it("skips overlapping runs while one is in progress", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-15T12:00:00.000Z"));

    let release!: () => void;
    const blocker = new Promise<number>((resolve) => {
      release = () => resolve(1);
    });

    const repository = createRepositoryMock();
    vi.mocked(repository.deleteDailyForecastsBefore).mockImplementationOnce(
      () => blocker,
    );

    const job = new ForecastCleanupJob(
      repository,
      { intervalHours: 1, retentionDays: 2 },
    );

    job.start();
    await Promise.resolve();

    expect(repository.deleteDailyForecastsBefore).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(60 * 60 * 1000);
    expect(repository.deleteDailyForecastsBefore).toHaveBeenCalledTimes(1);

    release();
    await vi.waitFor(() => {
      expect(repository.deleteDailyForecastsBefore).toHaveBeenCalledTimes(1);
    });

    job.stop();
  });

  it("logs warning and does not throw when repository fails", async () => {
    const repository = createRepositoryMock();
    const error = new Error("db down");
    vi.mocked(repository.deleteDailyForecastsBefore).mockRejectedValueOnce(error);

    const warn = vi.fn();
    const job = new ForecastCleanupJob(
      repository,
      { intervalHours: 24, retentionDays: 2 },
      { info: vi.fn(), warn },
    );

    job.start();
    await vi.waitFor(() => {
      expect(warn).toHaveBeenCalledWith(
        expect.objectContaining({ err: error, cutoffDate: expect.any(String) }),
        "Forecast cleanup failed",
      );
    });

    job.stop();
  });

  it("stops periodic runs after stop()", async () => {
    vi.useFakeTimers();

    const repository = createRepositoryMock();
    const job = new ForecastCleanupJob(
      repository,
      { intervalHours: 1, retentionDays: 2 },
    );

    job.start();
    await vi.waitFor(() => {
      expect(repository.deleteDailyForecastsBefore).toHaveBeenCalledTimes(1);
    });

    job.stop();

    vi.mocked(repository.deleteDailyForecastsBefore).mockClear();
    await vi.advanceTimersByTimeAsync(2 * 60 * 60 * 1000);
    expect(repository.deleteDailyForecastsBefore).not.toHaveBeenCalled();
  });
});