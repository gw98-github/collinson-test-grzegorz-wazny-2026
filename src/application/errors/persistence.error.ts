export type PersistenceOperation =
  | "findBundle"
  | "upsertBundle"
  | "deleteDailyForecastsBefore";

export class PersistenceError extends Error {
  readonly code = "PERSISTENCE_ERROR" as const;

  constructor(
    readonly operation: PersistenceOperation,
    readonly cause?: unknown,
    readonly detail?: string,
  ) {
    const detailSuffix = detail ? `: ${detail}` : "";
    super(`Persistence ${operation} failed${detailSuffix}`);
    this.name = "PersistenceError";
  }
}

export async function runPersistence<T>(
  operation: PersistenceOperation,
  fn: () => Promise<T>,
): Promise<T> {
  try {
    return await fn();
  } catch (cause) {
    if (cause instanceof PersistenceError) {
      throw cause;
    }
    throw new PersistenceError(operation, cause);
  }
}