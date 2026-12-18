# ADR 001: Project structure and modules

**Status:** Accepted (updated for layered layout)

## Context

The service covers weather ingestion, persistence, scoring, and GraphQL. We need a clear layout that separates business rules, use cases, adapters, and HTTP/GraphQL without heavy ceremony.

## Decision

- **Runtime code** lives under `src/` in four layers:
  - **`domain/`** — types, constants, activity scorers (no I/O, no framework imports).
  - **`application/`** — ports, use-case services, application errors.
  - **`infrastructure/`** — config, persistence adapters, Open-Meteo, gateway chain.
  - **`api/`** — Fastify factory, GraphQL (Mercurius), server entry (`api/index.ts`).
- **Bootstrap:** `src/index.ts` imports `api/index.ts` (listen). Composition (wiring ports to adapters) lives in **`api/app.ts`**.
- **ESM** (`"type": "module"`). In **TypeScript source**, use **`.js` extensions in import paths** (`moduleResolution: NodeNext`).
- **File naming** (suffixes, domain grouping): see [ADR 006](./006-layer-naming-and-simplification.md).
- **Documentation:** `docs/business/`, `docs/adr/`, `docs/engineering/`; process notes in `HISTORY.md`.

Dependency rule: **domain** ← **application** ← **infrastructure** / **api**. Domain never imports outer layers.

Example (`api/app.ts`):

```typescript
import { ForecastCacheService } from "../application/services/forecast-cache.service.js";
import { SqliteForecastRepository } from "../infrastructure/persistence/sqlite/sqlite-forecast.repository.js";
import { weatherGatewayChain } from "../infrastructure/weather/weather-gateway.chain.js";
```

## Consequences

- GraphQL and Fastify stay at the edge; business and scoring stay testable without HTTP.
- Swapping SQLite or Open-Meteo means changing `infrastructure/` and composition in `api/app.ts`.
- Import paths remain ESM-style `.js` suffixes in `.ts` sources.