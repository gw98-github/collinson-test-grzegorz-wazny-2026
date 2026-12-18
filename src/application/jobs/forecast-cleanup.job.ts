import type { ForecastRepository } from "../ports/forecast.repository.js";

export type ForecastCleanupLogger = {
  info(payload: object, message: string): void;
  warn(payload: object, message: string): void;
};

export type ForecastCleanupConfig = {
  intervalHours: number;
  retentionDays: number;
};

function cutoffDateForRetention(retentionDays: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - retentionDays);
  return d.toISOString().slice(0, 10);
}

export class ForecastCleanupJob {
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private running = false;

  constructor(
    private readonly repository: Pick<
      ForecastRepository,
      "deleteDailyForecastsBefore"
    >,
    private readonly config: ForecastCleanupConfig,
    private readonly logger?: ForecastCleanupLogger,
  ) {}

  start(): void {
    void this.runCleanup();
    const intervalMs = this.config.intervalHours * 60 * 60 * 1000;
    this.intervalId = setInterval(() => {
      void this.runCleanup();
    }, intervalMs);
  }

  stop(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private async runCleanup(): Promise<void> {
    if (this.running) {
      return;
    }
    this.running = true;
    const cutoffDate = cutoffDateForRetention(this.config.retentionDays);

    try {
      const deleted = await this.repository.deleteDailyForecastsBefore(
        cutoffDate,
      );
      this.logger?.info(
        { deleted, cutoffDate, job: "forecast-cleanup" },
        `Forecast cleanup completed (deleted=${deleted}, cutoffDate=${cutoffDate})`,
      );
    } catch (err) {
      this.logger?.warn({ err, cutoffDate }, "Forecast cleanup failed");
    } finally {
      this.running = false;
    }
  }
}