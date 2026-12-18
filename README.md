# Activity Weather API

Backend service for the Senior / Lead Engineer take-home exercise: given a city or town, rank how suitable the next 7 days are for skiing, surfing, and indoor/outdoor sightseeing using persisted Open-Meteo weather data. **GraphQL** API on **Node.js** and **TypeScript**.

Flow: **`searchLocations`** (live geocoding) → **`activityRankings(location: { latitude, longitude })`** for all four activities over the next **7 days**. Forecasts are **cached in SQLite** (Prisma): refreshes from Open-Meteo when older than **`forecastCache.ttlHours`** (**6 hours** in [`src/infrastructure/config/index.ts`](src/infrastructure/config/index.ts)). If refresh fails, **stale cache** is served when available. **Per-day** scores are **0–100** integers, or **`null`** when fewer than **75%** of factor weights are available (`scoring` in config). GraphQL arguments are validated with **Zod** at resolver boundaries. See [architecture](./docs/engineering/architecture.md) for diagrams and how to inspect the database.

**Repository:** [github.com/gw98-github/collinson-test-grzegorz-wazny-2026](https://github.com/gw98-github/collinson-test-grzegorz-wazny-2026)

## Table of contents

- [Technology stack](#technology-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Quick start (`run.sh`)](#quick-start-runsh)
- [Environment configuration](#environment-configuration)
- [Commands](#commands)
- [Project structure](#project-structure)
- [Documentation](#documentation)
- [Assumptions (bootstrap only)](#assumptions-bootstrap-only)

## Technology stack

- Node.js 20+
- TypeScript (strict)
- Fastify
- GraphQL (Mercurius)
- Zod + fastify-type-provider-zod
- ESLint
- dotenv
- Prisma 7 + SQLite (`@prisma/adapter-better-sqlite3`, `prisma7.config.ts` for `DATABASE_URL`)

## Prerequisites

- Node.js 20 or newer
- npm
- Bash (for `run.sh`; on Windows use Git Bash or WSL)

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

Details: [docs/engineering/architecture.md](./docs/engineering/architecture.md).

## Commands

| Command              | Description                                          |
| -------------------- | ---------------------------------------------------- |
| `./run.sh`           | Prerequisites, env check, development server (watch) |
| `npm run dev`        | Development server with `tsx watch`                  |
| `npm run lint`       | ESLint                                               |
| `npm run lint:fix`   | ESLint with auto-fix                                 |
| `npm run build`      | Compile TypeScript to `dist/`                        |
| `npm start`          | Run compiled `dist/index.js` (run `build` first)     |
| `npm test`           | Vitest unit tests + HTTP e2e (mocked Open-Meteo)     |
| `npm run test:watch` | Vitest in watch mode                                 |
| `npm run test:integration:live` | Optional smoke test against live Open-Meteo (not in CI) |
| `npm run ci` | Lint, test, and build (same as GitHub Actions) |
| `npm run db:migrate` | Apply Prisma migrations (`prisma migrate deploy`) |
| `npm run db:studio` | Open Prisma Studio on `DATABASE_URL` |

### Continuous integration

On every **push** and **pull request**, [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs `npm ci`, `prisma migrate deploy`, then `npm run lint`, `npm test`, and `npm run build` on Node.js 20.

GraphiQL is available in development at `http://127.0.0.1:3000/graphiql` after the server starts.

```graphql
query {
  searchLocations(name: "London", count: 10) {
    name
    latitude
    longitude
  }
}

query {
  activityRankings(location: { latitude: 51.50853, longitude: -0.12574 }) {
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

No matching cities/towns returns `{ searchLocations: [] }`. Invalid GraphQL arguments return `extensions.code: BAD_USER_INPUT` with `issues` (HTTP **400**). Open-Meteo HTTP failures (including 429) return GraphQL errors with `extensions.code: WEATHER_PROVIDER_ERROR` and `upstreamStatus`.

`searchLocations` returns **cities and towns only** (GeoNames populated-place feature codes); Open-Meteo is asked for up to `geocoding.providerFetchCount` (50) rows, filtered, then sliced to `count` (default `geocoding.defaultResultCount` in [`src/infrastructure/config/index.ts`](src/infrastructure/config/index.ts)). When more than one place is returned, each `name` is `name, country, admin1, …` with only non-empty admin levels included.

## Project structure

```
src/
  domain/              # types/, activity.constants.ts, scorers/, scoring.utils.ts
  application/         # Ports, *.service.ts, jobs/ (forecast cleanup)
  infrastructure/      # config/, persistence/sqlite, weather/
  api/                 # Fastify buildApp, GraphQL (Mercurius), server entry
  index.ts             # Boots api/index.ts
prisma/                # Schema and migrations (SQLite)
```

docs/
  business/        # Requirements from assignment
  adr/             # Architecture decision records (see ADR 006 for naming)
  engineering/     # Architecture diagrams
run.sh             # Local bootstrap and dev start
HISTORY.md         # Prompt/decision log
QUESTIONS.md       # Your open questions
```

Naming conventions: [docs/adr/006-layer-naming-and-simplification.md](docs/adr/006-layer-naming-and-simplification.md).

## Documentation

- [Documentation index](./docs/README.md)
- [Application architecture](./docs/engineering/architecture.md)
- [Business requirements](./docs/business/README.md)
- [ADRs](./docs/adr/README.md)
- [Project history](./HISTORY.md)
- [Questions](./QUESTIONS.md)

## Assumptions (bootstrap only)

- **Mercurius** is used for GraphQL on Fastify (see [ADR 003](./docs/adr/003-fastify-and-graphql.md)).
- A minimal `health` query exists to verify the stack; it is not part of the assignment domain.
