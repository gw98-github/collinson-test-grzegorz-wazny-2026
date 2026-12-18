import { PersistenceError } from "../../../application/errors/persistence.error.js";
import type { DailyForecastSlice } from "../../../domain/types/forecast.types.js";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function assertIsoCalendarDate(
  date: string,
  operation: "upsertBundle" | "deleteDailyForecastsBefore",
): void {
  if (!ISO_DATE.test(date)) {
    throw new PersistenceError(
      operation,
      undefined,
      `expected YYYY-MM-DD date, got ${JSON.stringify(date)}`,
    );
  }
  const parsed = new Date(`${date}T00:00:00.000Z`);
  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== date
  ) {
    throw new PersistenceError(
      operation,
      undefined,
      `invalid calendar date ${JSON.stringify(date)}`,
    );
  }
}

export function assertValidForecastDays(days: DailyForecastSlice[]): void {
  const seen = new Set<string>();
  for (const day of days) {
    assertIsoCalendarDate(day.date, "upsertBundle");
    if (seen.has(day.date)) {
      throw new PersistenceError(
        "upsertBundle",
        undefined,
        `duplicate forecast date ${day.date}`,
      );
    }
    seen.add(day.date);
  }
}