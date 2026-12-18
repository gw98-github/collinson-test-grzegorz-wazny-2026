# Activity Weather API

Backend service for the Senior / Lead Engineer take-home exercise: given a city or town, rank how suitable the next 7 days are for skiing, surfing, and indoor/outdoor sightseeing using persisted Open-Meteo weather data. **GraphQL** API on **Node.js** and **TypeScript**.

Flow: **`searchLocations`** → use **`latitude`** / **`longitude`** from a hit → **`activityRankings(location: { latitude, longitude })`** for all four activities over the next **7 days** (one Open-Meteo forecast per rankings request, not persisted). Scores are **whole numbers** (0–100), or **`null`** when fewer than **75%** of factor weights are available (`src/config/scoring.ts`). GraphQL arguments are validated with **Zod** at resolver boundaries (`src/graphql/validation/`).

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

The script checks Node.js 20+, installs dependencies if `node_modules` is missing, ensures `.env` exists (copies from `.env.example` if needed), validates configuration via `src/config/env.ts`, then runs `npm run dev`.

## Environment configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `HOST` | `127.0.0.1` | Bind address |
| `PORT` | `3000` | HTTP port |
| `NODE_ENV` | `development` | `development` \| `production` \| `test` |

See `.env.example`. Values are validated at startup via Zod (`src/config/env.ts`).

## Commands

| Command | Description |
|---------|-------------|
| `./run.sh` | Prerequisites, env check, development server (watch) |
| `npm run dev` | Development server with `tsx watch` |
| `npm run lint` | ESLint |
| `npm run lint:fix` | ESLint with auto-fix |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled `dist/index.js` (run `build` first) |
| `npm test` | Run Vitest unit tests |
| `npm run test:watch` | Vitest in watch mode |
| `npm run ci` | Lint, test, and build (same as GitHub Actions) |

### Continuous integration

On every **push** and **pull request**, [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs `npm ci`, then `npm run lint`, `npm test`, and `npm run build` on Node.js 20.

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

`searchLocations` returns **cities and towns only** (GeoNames populated-place feature codes); Open-Meteo is asked for up to `geocodingConfig.providerFetchCount` (50) rows, filtered, then sliced to `count` (default `geocodingConfig.defaultResultCount` in [`src/config/geocoding.ts`](src/config/geocoding.ts)). When more than one place is returned, each `name` is `name, country, admin1, …` with only non-empty admin levels included.

## Project structure

```
src/
  activities/      # Scorer registry, template base, per-activity strategies
  ranking/         # getActivityRankings orchestration
  weather/         # Provider chain, geocoding search, daily forecast types
  domain/          # PlaceRef, ForecastLocation, ranking types
  errors/          # ValidationError, WeatherProviderError
  config/          # env + scoring thresholds
  graphql/         # schema, resolvers, Zod parse-args
docs/
  business/        # Requirements from assignment
  adr/             # Architecture decision records
run.sh             # Local bootstrap and dev start
HISTORY.md         # Prompt/decision log
QUESTIONS.md       # Your open questions
```

## Documentation

- [Documentation index](./docs/README.md)
- [Business requirements](./docs/business/README.md)
- [ADRs](./docs/adr/README.md)
- [Project history](./HISTORY.md)
- [Questions](./QUESTIONS.md)

## Assumptions (bootstrap only)

- **Mercurius** is used for GraphQL on Fastify (see [ADR 003](./docs/adr/003-fastify-and-graphql.md)).
- A minimal `health` query exists to verify the stack; it is not part of the assignment domain.