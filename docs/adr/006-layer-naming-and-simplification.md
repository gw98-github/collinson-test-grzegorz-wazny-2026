# ADR 006: Layer naming and domain simplification

**Status:** Accepted

## Context

After introducing four layers (ADR 001), the codebase still had parallel weather abstractions (`WeatherGateway` vs `WeatherProvider`), a scorer class hierarchy (`ActivityScorerBase`), many one-type-per-file domain modules, and asymmetric persistence folders (SQLite in a subfolder, in-memory as a loose file). That made navigation and testing noisier than the assignment scope requires.

## Decision

Keep **API**, **Application**, **Domain**, and **Infrastructure** with the same dependency rule: domain never imports outer layers.

### File suffix conventions

| Suffix | Layer | Use for |
|--------|-------|---------|
| `.types.ts` | domain (mostly) | Shared shapes without runtime logic |
| `.constants.ts` | domain / infrastructure | Enums, thresholds, tuning knobs |
| `.utils.ts` | domain | Pure helpers (e.g. weighted score math) |
| `.scorer.ts` | domain | Per-activity scoring |
| `.service.ts` | application | Use cases orchestrating ports |
| `.repository.ts` | application port + infra impl | Persistence contract / adapters |
| `.adapter.ts` | infrastructure | External HTTP/API clients |
| `.mapper.ts` | infrastructure | DTO ↔ domain mapping |
| `.chain.ts` | infrastructure | Multi-provider wiring (single file, no extra service layer) |

### Domain

- Types under `domain/types/*.types.ts`; `activity.constants.ts` at domain root (GraphQL enum).
- App tuneables in `infrastructure/config/app.constants.ts` (including `scoring.minWeightCoverage`).
- Scorers live under `domain/scorers/*.scorer.ts` and expose a plain **`ActivityScorer`** (`activity` + `score(day)`). No base class.
- Registry: `activity-scorers.registry.ts`.

### Application ports

- **One weather port:** [`WeatherGateway`](../../src/application/ports/weather.gateway.ts) (`id`, `searchLocations`, `fetchDailyForecast`). Adapters and [`WeatherGatewayChain`](../../src/infrastructure/weather/weather-gateway.chain.ts) implement it.
- **Forecast persistence:** [`ForecastRepository`](../../src/application/ports/forecast.repository.ts) unchanged in role.

### Infrastructure

- Persistence: `infrastructure/persistence/sqlite/` with `*.repository.ts` and `sqlite-forecast.mapper.ts`.
- Config: env parsing in `config/index.ts`; tuneables in `config/app.constants.ts`.
- Open-Meteo response shapes in `open-meteo.types.ts`.

## Consequences

- Fewer types to mock in tests (one weather gateway).
- Scorers are plain objects/functions; same business rules, less inheritance.
- README and architecture docs reference ADR 006 for naming; ADR 001 stays focused on layers only.