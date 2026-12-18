# Application architecture

## Layer overview

```mermaid
flowchart TB
  Client[HTTP client]
  Fastify[Fastify]
  Mercurius[Mercurius GraphQL]
  Resolvers[resolvers.ts]
  subgraph services [Services]
    LocationSearch[location-search.service]
    Ranking[getActivityRankings]
    ForecastCache[ForecastCacheService]
    Scorers[activity scorers]
  end
  subgraph ports [Ports]
    ForecastRepo[ForecastRepository]
    WeatherProv[WeatherProvider]
  end
  subgraph adapters [Adapters]
    SqliteRepo[SqliteForecastRepository]
    OpenMeteo[OpenMeteoAdapter]
  end
  SQLite[(SQLite file)]
  OM[Open-Meteo API]
  Client --> Fastify
  Fastify --> Mercurius
  Mercurius --> Resolvers
  Resolvers --> LocationSearch
  Resolvers --> Ranking
  LocationSearch --> WeatherProv
  Ranking --> ForecastCache
  Ranking --> Scorers
  ForecastCache --> ForecastRepo
  ForecastCache --> WeatherProv
  SqliteRepo -.-> ForecastRepo
  OpenMeteo -.-> WeatherProv
  SqliteRepo --> SQLite
  OpenMeteo --> OM
  WeatherProv --> OpenMeteo
```

| Piece | Role |
|-------|------|
| [`ForecastRepository`](../../src/storage/forecast.repository.ts) | Port: load/save a 7-day forecast bundle for lat/lon. |
| [`SqliteForecastRepository`](../../src/storage/sqlite/sqlite-forecast.repository.ts) | SQLite implementation (Prisma). Swap this folder to change DB. |
| [`ForecastCacheService`](../../src/weather/forecast-cache.service.ts) | TTL, fetch vs cache, stale fallback on provider errors. |
| [`ProviderChain`](../../src/weather/providers/provider-chain.ts) | Live Open-Meteo HTTP (geocoding + forecast). |

## Request wiring and context

```mermaid
sequenceDiagram
  participant Index as index.ts
  participant App as buildApp
  participant GQL as graphqlPlugin
  participant Req as POST /graphql

  Index->>App: buildApp
  App->>App: runMigrations, create SqliteForecastRepository
  App->>App: decorate forecastCache on Fastify instance
  App->>GQL: register Mercurius
  Note over GQL: context returns forecastCache from request.server
  Req->>GQL: GraphQL operation
  GQL->>GQL: resolvers use context.forecastCache
```

Code: [`buildApp`](../../src/app.ts) → [`graphql/plugin.ts`](../../src/graphql/plugin.ts) `context` → [`GraphqlContext`](../../src/graphql/context.ts).

## Sequence: `searchLocations`

No database. Geocoding only.

```mermaid
sequenceDiagram
  participant Client
  participant API as GraphQL
  participant Zod as Zod parse-args
  participant Search as location-search.service
  participant Chain as ProviderChain
  participant OM as Open-Meteo geocoding

  Client->>API: searchLocations(name, count?)
  API->>Zod: validate args
  API->>Search: searchLocations
  Search->>Chain: searchLocations
  Chain->>OM: HTTP geocoding
  OM-->>Chain: places
  Chain-->>Search: PlaceRef list
  Search-->>API: filtered/disambiguated names
  API-->>Client: PlaceRef array or empty
```

## Sequence: `activityRankings`

Uses SQLite cache + forecast API. Config TTL: [`forecastCache.ttlHours`](../../src/config/index.ts) (default 6h).

```mermaid
sequenceDiagram
  participant Client
  participant API as GraphQL
  participant Rank as ranking.service
  participant Cache as ForecastCacheService
  participant Repo as SqliteForecastRepository
  participant OM as Open-Meteo forecast
  participant Score as scorers

  Client->>API: activityRankings(location)
  API->>Rank: getActivityRankings(location, forecastCache)
  Rank->>Cache: getDailyForecast
  Cache->>Repo: findBundle
  alt Cache fresh within TTL
    Repo-->>Cache: days
    Cache-->>Rank: days
  else Miss or stale
    Cache->>OM: fetchDailyForecast
    alt Provider OK
      OM-->>Cache: 7 days
      Cache->>Repo: upsertBundle
      Cache-->>Rank: days
    else Provider error and stale exists
      OM-->>Cache: error
      Cache-->>Rank: stale days
    else Provider error no cache
      OM-->>Cache: error
      Cache-->>Rank: throw WeatherProviderError
    end
  end
  Rank->>Score: compute per day
  Rank-->>API: ActivityRankings
  API-->>Client: scores per activity per day
```

## Inspecting SQLite data

After calling `activityRankings` for a coordinate pair you should see:

- One row in **`ForecastLocation`** (latitude, longitude, `fetchedAt`).
- Up to **seven** rows in **`DailyForecast`** for that location (one per date).

**GUI (recommended):**

```bash
npm run db:studio
```

Opens Prisma Studio on the database from `DATABASE_URL` (URL is defined in [`prisma7.config.ts`](../../prisma7.config.ts); runtime client uses the Better SQLite3 driver adapter in [`database.ts`](../../src/storage/sqlite/database.ts)).

**CLI:** SQLite shell on the file path from `DATABASE_URL` (e.g. `data/weather.db`). Table names: `ForecastLocation`, `DailyForecast`. On Windows, [DB Browser for SQLite](https://sqlitebrowser.org/) is a simple alternative to the `sqlite3` binary.