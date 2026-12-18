# Activity Weather API

Backend service for the Senior / Lead Engineer take-home exercise: given a city or town, rank how suitable the next 7 days are for skiing, surfing, and indoor/outdoor sightseeing using persisted Open-Meteo weather data. **GraphQL** API on **Node.js** and **TypeScript**.

Flow: **`searchLocations`** (live geocoding) → **`activityRankings(location: { latitude, longitude })`** for all four activities over the next **7 days**. Forecasts are **cached in SQLite** (Prisma): refreshes from Open-Meteo when older than **`forecastCache.ttlHours`** (**6 hours** in [`src/infrastructure/config/index.ts`](src/infrastructure/config/index.ts)). If refresh fails, **stale cache** is served when available. **Per-day** scores are **0–100** integers, or **`null`** when fewer than **75%** of factor weights are available (`scoring` in config). GraphQL arguments are validated with **Zod** at resolver boundaries. See [architecture](./docs/engineering/architecture.md) for diagrams and how to inspect the database.

**Repository:** [github.com/gw98-github/collinson-test-grzegorz-wazny-2026](https://github.com/gw98-github/collinson-test-grzegorz-wazny-2026)

Personal working notes (questions, decisions, discovery steps): [`NOTES.md`](./NOTES.md).

## Table of contents

- [Technology stack](#technology-stack) (includes [Persistence](#persistence-prisma-7--sqlite))
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Quick start (`run.sh`)](#quick-start-runsh)
- [Try GraphQL](#try-graphql)
- [Environment configuration](#environment-configuration)
- [Documentation](#documentation)
- [Continuous integration](#continuous-integration)
- [Assumptions (bootstrap only)](#assumptions-bootstrap-only)

## Technology stack

- Node.js 20+
- TypeScript (strict)
- Fastify
- GraphQL (Mercurius)
- Zod + fastify-type-provider-zod
- ESLint
- dotenv
- Prisma 7 + SQLite — see [Persistence](#persistence-prisma-7--sqlite) below

## Prerequisites

- Node.js 20 or newer
- npm
- Bash (for `run.sh`; on Windows use Git Bash or WSL)

### Persistence (Prisma 7 + SQLite)

The project uses Prisma 7 with the `better-sqlite3` driver adapter to keep database access lightweight and compatible with Prisma's adapter-based architecture. Pending migrations are applied automatically at startup, simplifying deployment and ensuring the database schema is up to date. Runtime URL: `DATABASE_URL` in `.env`; CLI/migrate: [`prisma7.config.ts`](prisma7.config.ts).

## Installation

```bash
git clone https://github.com/gw98-github/collinson-test-grzegorz-wazny-2026.git
cd collinson-test-grzegorz-wazny-2026
npm install
cp .env.example .env
```

## Quick start (`run.sh`)

From the project root:

```bash
chmod +x run.sh   # first time on Unix-like systems
./run.sh
```

The script checks Node.js 20+, installs dependencies if `node_modules` is missing, ensures `.env` exists (copies from `.env.example` if needed), validates configuration via `src/infrastructure/config/index.ts`, applies migrations, then runs `npm run dev`.

To run the same checks as CI locally (after migrations):

```bash
mkdir -p data
npm run db:migrate
npm run ci
```

`npm run ci` runs `lint`, `test`, and `build`.

## Try GraphQL

With `./run.sh` or `npm run dev` (`NODE_ENV=development`), open **GraphiQL** at [http://127.0.0.1:3000/graphiql](http://127.0.0.1:3000/graphiql) and run:

```graphql
query {
  searchLocations(name: "London", count: 10) {
    name
    latitude
    longitude
  }
}
```

```graphql
query {
  activityRankings(
    location: { latitude: 51.10286, longitude: 17.03006 }
  ) {
    location
    activities {
      activity
      days {
        date
        score
      }
    }
  }
}
```

No matching cities/towns returns `{ "searchLocations": [] }`. Invalid GraphQL arguments return `extensions.code: BAD_USER_INPUT` with `issues` (HTTP **400**). Open-Meteo HTTP failures (including 429) return GraphQL errors with `extensions.code: WEATHER_PROVIDER_ERROR` and `upstreamStatus`.

`searchLocations` returns **cities and towns only** (GeoNames populated-place feature codes); Open-Meteo is asked for up to `geocoding.providerFetchCount` (50) rows, filtered, then sliced to `count` (default `geocoding.defaultResultCount` in [`src/infrastructure/config/index.ts`](src/infrastructure/config/index.ts)). When more than one place is returned, each `name` is `name, country, admin1, …` with only non-empty admin levels included.

## Environment configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `HOST` | `127.0.0.1` | Bind address |
| `PORT` | `3000` | HTTP port |
| `NODE_ENV` | `development` | `development` \| `production` \| `test` |
| `DATABASE_URL` | `file:./data/weather.db` | SQLite URL for forecast cache |

App tuning (TTL, geocoding limits, **`scoring.minWeightCoverage`**, **`forecastCleanup`** interval/retention) lives in **`src/infrastructure/config/app.constants.ts`**, not env. A background job purges expired daily forecast rows (default: every 24h, keep last 2 days of forecast dates); see [architecture](./docs/engineering/architecture.md). See `.env.example`. Environment variables are validated at startup via Zod in `src/infrastructure/config/index.ts`.

### Inspecting the database

- **`npm run db:studio`** — Prisma Studio (easiest).
- After `activityRankings`, check tables `ForecastLocation` and `DailyForecast` (up to 7 rows per location).

Layer and folder layout: [architecture.md — Layer overview](./docs/engineering/architecture.md#layer-overview).

## Documentation

**Start here (reasoning and design):**

- [**NOTES.md**](./NOTES.md) — assignment questions, assumptions, discovery, and implementation reasoning
- [Application architecture](./docs/engineering/architecture.md) — layers, patterns, sequences, testing

**Supporting material:**

- [Documentation index](./docs/README.md)
- [Business requirements](./docs/business/README.md)
- [ADRs](./docs/adr/README.md) — engineering conventions
- [Project history](./HISTORY.md) — append-only development log (optional detail)

## Continuous integration

On every **push** and **pull request**, [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs `npm ci`, `prisma migrate deploy`, then the same verify steps as `npm run ci` (`lint`, `test`, `build`) on Node.js 20.

## Assumptions (bootstrap only)

- **Mercurius** is used for GraphQL on Fastify (see [ADR 003](./docs/adr/003-fastify-and-graphql.md)).
- A minimal `health` query exists to verify the stack; it is not part of the assignment domain.