# ADR 005: Weather forecast persistence

**Status:** Accepted

## Context

The assignment requires persisting Open-Meteo forecasts and avoiding a provider call on every rankings request. Rankings are keyed by coordinates (`ForecastLocation`).

## Decision

- **SQLite** file database (`DATABASE_URL`, default `file:./data/weather.db`).
- **Prisma 7** ORM: schema and migrations under `prisma/`; connection URL in [`prisma7.config.ts`](../../prisma7.config.ts) (not in `schema.prisma`).
- **Driver adapter** [`@prisma/adapter-better-sqlite3`](https://www.prisma.io/docs/orm/overview/databases/database-drivers): `PrismaClient` is created in [`database.ts`](../../src/infrastructure/persistence/sqlite/database.ts) with `PrismaBetterSqlite3`. Swap `infrastructure/persistence/sqlite/` to change database later.
- **Repository port** [`ForecastRepository`](../../src/application/ports/forecast.repository.ts); **adapter** [`SqliteForecastRepository`](../../src/infrastructure/persistence/sqlite/sqlite-forecast.repository.ts). Rankings use the port via [`ForecastCacheService`](../../src/application/services/forecast-cache.service.ts), not Prisma types in domain code.
- **Lazy refresh:** default TTL **6 hours** in [`forecastCache`](../../src/infrastructure/config/app.constants.ts) (not an env var). On stale cache, refetch and upsert; on provider failure, return stale bundle if present.
- **Tables:** `ForecastLocation` (lat/lon, `fetchedAt`) and `DailyForecast` (seven-day metrics per location). Geocoding/search stays uncached.
- **Retention:** [`ForecastCleanupJob`](../../src/application/jobs/forecast-cleanup.job.ts) removes expired `DailyForecast` rows via `deleteDailyForecastsBefore` on the repository port; defaults in [`forecastCleanup`](../../src/infrastructure/config/app.constants.ts) (24h interval, 2-day date retention).

## Consequences

- `npm run db:migrate` / `prisma migrate deploy` required on deploy and CI.
- `searchLocations` still calls Open-Meteo; only **`activityRankings`** uses the cache.
- Inspect data with `npm run db:studio` (see [architecture](../engineering/architecture.md)).