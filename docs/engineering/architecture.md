# Application architecture

## Layer overview

```mermaid
flowchart TB
  Client[HTTP client]
  subgraph api [API]
    Fastify[Fastify]
    Mercurius[Mercurius GraphQL]
    Resolvers[resolvers]
    App[buildApp composition]
  end
  subgraph application [Application]
    LocationSearch[location-search.service]
    Ranking[ranking.service]
    ForecastCache[ForecastCacheService]
    ForecastCleanup[ForecastCleanupJob]
    Ports[Ports: ForecastRepository, WeatherGateway]
  end
  subgraph domain [Domain]
    Scorers[scorers]
    Types[types and constants]
  end
  subgraph infrastructure [Infrastructure]
    SqliteRepo[SqliteForecastRepository]
    OpenMeteo[OpenMeteoAdapter]
    Chain[WeatherGatewayChain]
    Config[config]
  end
  SQLite[(SQLite file)]
  OM[Open-Meteo API]
  Client --> Fastify
  Fastify --> Mercurius
  Mercurius --> Resolvers
  App --> Fastify
  App --> ForecastCleanup
  Resolvers --> LocationSearch
  Resolvers --> Ranking
  LocationSearch --> Ports
  Ranking --> ForecastCache
  Ranking --> Scorers
  ForecastCache --> Ports
  ForecastCleanup --> SqliteRepo
  SqliteRepo -.-> Ports
  Chain -.-> Ports
  OpenMeteo --> Chain
  SqliteRepo --> SQLite
  Chain --> OM
```

| Layer | Folder | Role | Key locations |
|-------|--------|------|----------------|
| Domain | [`src/domain/`](../../src/domain/) | Types, activity constants, scorers, scoring utilities | [`types/`](../../src/domain/types/), [`activity.constants.ts`](../../src/domain/activity.constants.ts), [`scorers/`](../../src/domain/scorers/), [`scoring.utils.ts`](../../src/domain/scoring.utils.ts) |
| Application | [`src/application/`](../../src/application/) | Ports, use-case services, background jobs (forecast cleanup) | [`ports/`](../../src/application/ports/), [`services/`](../../src/application/services/), [`jobs/forecast-cleanup.job.ts`](../../src/application/jobs/forecast-cleanup.job.ts) |
| Infrastructure | [`src/infrastructure/`](../../src/infrastructure/) | Config, SQLite persistence, Open-Meteo weather adapters | [`config/`](../../src/infrastructure/config/), [`persistence/sqlite/`](../../src/infrastructure/persistence/sqlite/), [`weather/`](../../src/infrastructure/weather/) |
| API | [`src/api/`](../../src/api/) | `buildApp`, GraphQL (Mercurius), server entry | [`app.ts`](../../src/api/app.ts), [`graphql/`](../../src/api/graphql/), [`index.ts`](../../src/api/index.ts) |

### Repository layout (outside layers)

| Path | Role |
|------|------|
| `prisma/` | Schema and migrations |
| `docs/` | Business specs, ADRs, engineering architecture |
| `NOTES.md` | Primary author notes: questions, assumptions, reasoning |
| `HISTORY.md` | Optional append-only prompt/decision log |
| `run.sh` | Local bootstrap and dev server |

Naming conventions: [ADR 006](../adr/006-layer-naming-and-simplification.md).

## Patterns used (and why)

| Pattern | Where | Why (from product / notes) |
|--------|--------|----------------------------|
| **Layered architecture** (API → Application → Domain ← Infrastructure) | [`src/api/`](../../src/api/), [`application/`](../../src/application/), [`domain/`](../../src/domain/), [`infrastructure/`](../../src/infrastructure/) | Separate GraphQL/HTTP, use cases, business rules, and I/O so scoring stays testable without the network ([ADR 001](../adr/001-project-structure.md)); aligns with “separate query logic and data operations” ([NOTES.md](../../NOTES.md) §5). |
| **Ports and adapters** | [`ForecastRepository`](../../src/application/ports/forecast.repository.ts), [`WeatherGateway`](../../src/application/ports/weather.gateway.ts) + SQLite / Open-Meteo impls | Swap SQLite or weather provider without changing rankings/cache ([ADR 005](../adr/005-weather-persistence.md)); keeps domain free of Prisma/HTTP. |
| **Repository** | [`SqliteForecastRepository`](../../src/infrastructure/persistence/sqlite/sqlite-forecast.repository.ts) | Forecast cache persistence (1:N location → daily rows, SQL for simple relations — [NOTES.md](../../NOTES.md) §8). [`ForecastCacheService`](../../src/application/services/forecast-cache.service.ts) tests use an inline port stub, not a second adapter. |
| **Gateway + adapter** | [`OpenMeteoAdapter`](../../src/infrastructure/weather/open-meteo/open-meteo.adapter.ts), [`WeatherGatewayChain`](../../src/infrastructure/weather/weather-gateway.chain.ts) | Hide Open-Meteo HTTP behind one application port; chain allows fallback providers later (TODO in chain). Live geocoding ([NOTES.md](../../NOTES.md) §7 — option 2, user-typed city). |
| **Application services (use cases)** | [`location-search.service.ts`](../../src/application/services/location-search.service.ts), [`forecast-cache.service.ts`](../../src/application/services/forecast-cache.service.ts), [`ranking.service.ts`](../../src/application/services/ranking.service.ts) | Thin orchestration: validate/query path vs cache TTL vs score all activities per day. |
| **Lazy cache + stale fallback** | [`forecast-cache.service.ts`](../../src/application/services/forecast-cache.service.ts) + [`app.constants.ts`](../../src/infrastructure/config/app.constants.ts) `forecastCache.ttlHours` | Avoid calling Open-Meteo every request (rate limits, cost, latency — [NOTES.md](../../NOTES.md) §8); on refresh failure, serve last good bundle ([ADR 005](../adr/005-weather-persistence.md)). |
| **Strategy (per activity)** | [`domain/scorers/*.scorer.ts`](../../src/domain/scorers/) + [`activity-scorers.registry.ts`](../../src/domain/activity-scorers.registry.ts) | Four activities, different factor weights/rules; registry returns all scorers for rankings (assignment scope). Indoor inverts outdoor score. |
| **Weighted score + coverage rule** | [`scoring.utils.ts`](../../src/domain/scoring.utils.ts), `scoring.minWeightCoverage` in [`app.constants.ts`](../../src/infrastructure/config/app.constants.ts) | Weighted average of factor sub-scores ([NOTES.md](../../NOTES.md) §5); return `null` when too many inputs missing (OQ / NOTES §4 — “reply with null or min weight”; implemented as 75% weight coverage). |
| **Mapper** | [`open-meteo/*.mapper.ts`](../../src/infrastructure/weather/open-meteo/), [`sqlite-forecast.mapper.ts`](../../src/infrastructure/persistence/sqlite/sqlite-forecast.mapper.ts) | Keep provider/DB shapes out of domain types. |
| **Background cleanup job** | [`forecast-cleanup.job.ts`](../../src/application/jobs/forecast-cleanup.job.ts), `forecastCleanup` in [`app.constants.ts`](../../src/infrastructure/config/app.constants.ts) | Periodically delete `DailyForecast` rows whose forecast `date` is older than retention (default 2 days); keep `ForecastLocation` rows ([NOTES.md](../../NOTES.md) §9). Non-overlapping runs; failures logged only. |
| **Composition root** | [`api/app.ts`](../../src/api/app.ts) | Wire Prisma repo, gateway chain, cache service, cleanup job (start/stop on Fastify lifecycle), GraphQL plugin. |
| **Zod at API boundary** | [`api/graphql/validation/`](../../src/api/graphql/validation/) | Single validation for GraphQL args ([ADR 002](../adr/002-typescript-and-validation.md)). |
| **Typed application errors → GraphQL extensions** | [`application/errors/`](../../src/application/errors/), [`api/graphql/errors.ts`](../../src/api/graphql/errors.ts) | `BAD_USER_INPUT`, `WEATHER_PROVIDER_ERROR`, `PERSISTENCE_ERROR` (503) ([NOTES.md](../../NOTES.md) §6). |

## Background forecast cleanup

[`ForecastCleanupJob`](../../src/application/jobs/forecast-cleanup.job.ts) runs on startup (except `NODE_ENV=test`) and every **`forecastCleanup.intervalHours`** (default **24**). It deletes `DailyForecast` rows with `date` strictly before today (UTC) minus **`forecastCleanup.retentionDays`** (default **2**). **`ForecastLocation`** rows are never removed.

Deletion goes through [`ForecastRepository.deleteDailyForecastsBefore`](../../src/application/ports/forecast.repository.ts) → SQLite `deleteMany`. Overlapping runs are skipped; errors are logged with `warn` and do not stop the server.

## Sequence: `searchLocations`

No database. Geocoding only.

```mermaid
sequenceDiagram
  participant Client
  participant API as GraphQL
  participant Zod as Zod parse-args
  participant Search as location-search.service
  participant Chain as WeatherGatewayChain
  participant OM as Open-Meteo geocoding

  Client->>API: searchLocations(name, count?)
  API->>Zod: validate args
  API->>Search: searchLocations(weather, name, count)
  Search->>Chain: searchLocations
  Chain->>OM: HTTP
  OM-->>Chain: places
  Chain-->>Search: PlaceRef[]
  Search-->>API: PlaceRef[]
  API-->>Client: JSON
```

## Sequence: `activityRankings`

Uses SQLite cache + forecast API. Config TTL: [`forecastCache.ttlHours`](../../src/infrastructure/config/app.constants.ts) (default 6h).

```mermaid
sequenceDiagram
  participant Client
  participant API as GraphQL
  participant Rank as ranking.service
  participant Cache as ForecastCacheService
  participant Repo as SqliteForecastRepository
  participant Chain as WeatherGatewayChain
  participant Score as activity scorers

  Client->>API: activityRankings(location)
  API->>Rank: getActivityRankings(location, forecastCache)
  Rank->>Cache: getDailyForecast
  alt cache fresh
    Cache->>Repo: findBundle
    Repo-->>Cache: days
  else stale or miss
    Cache->>Chain: fetchDailyForecast
    Chain-->>Cache: days
    Cache->>Repo: upsertBundle
  end
  Cache-->>Rank: DailyForecastSlice[]
  Rank->>Score: score per day
  Rank-->>API: ActivityRankings
  API-->>Client: scores per activity per day
```

## Testing layers

| Layer | Location | Scope |
|-------|----------|--------|
| **Unit** | `src/**/__tests__/*.test.ts` (except e2e) | Domain scorers/utils, cache service with port stubs, cleanup job, repository validation/mocks, GraphQL error formatter |
| **Integration** | SQLite repo tests, optional future adapter tests | Real `test.db` from Vitest global setup; Prisma round-trips |
| **E2E (in CI)** | [`src/api/__tests__/e2e/*.e2e.test.ts`](../../src/api/__tests__/e2e/) | Full [`buildApp`](../../src/api/app.ts) stack: location search, rankings + persistence, lifecycle + cleanup (`enableForecastCleanupOnListen`); mocked `fetch` fixtures in `e2e/fixtures/` |
| **Live integration (manual)** | `npm run test:integration:live` | Real Open-Meteo HTTP smoke check; not run in GitHub Actions |

Recommended **unit/integration gaps** to add later (not in e2e): Open-Meteo mappers, `http-error`, `WeatherGatewayChain`, `location-search` / `ranking` services, `formatGraphqlErrors` for provider errors.

## Inspecting SQLite data

After calling `activityRankings` for a coordinate pair you should see:

- One row in **`ForecastLocation`** (latitude, longitude, `fetchedAt`).
- Up to **seven** rows in **`DailyForecast`** for that location (one per date).

**GUI (recommended):**

```bash
npm run db:studio
```

Opens Prisma Studio on the database from `DATABASE_URL` (URL is defined in [`prisma7.config.ts`](../../prisma7.config.ts); runtime client uses the Better SQLite3 driver adapter in [`database.ts`](../../src/infrastructure/persistence/sqlite/database.ts)).

**CLI:** SQLite shell on the file path from `DATABASE_URL` (e.g. `data/weather.db`). Table names: `ForecastLocation`, `DailyForecast`. On Windows, [DB Browser for SQLite](https://sqlitebrowser.org/) is a simple alternative to the `sqlite3` binary.