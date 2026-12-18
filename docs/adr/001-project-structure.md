# ADR 001: Project structure and modules

**Status:** Accepted

## Context

The service will grow around weather ingestion, persistence, scoring, and GraphQL. We need a small, obvious layout without premature layering.

## Decision

- **Runtime code** lives under `src/`.
- **Entry:** `src/index.ts` (listen) and `src/app.ts` (Fastify factory).
- **By concern:** `src/config/`, `src/graphql/`, and future folders such as `src/weather/`, `src/storage/`, `src/ranking/` as features arrive.
- **One module per file** where practical; colocate GraphQL types/resolvers with their domain when the schema grows.
- **ESM** (`"type": "module"`). In **TypeScript source** (`.ts`), use **`.js` extensions in import paths** — required by `moduleResolution: NodeNext` (they refer to emitted files under `dist/`, not separate `.js` sources).
- **Documentation:** `docs/business/`, `docs/adr/`; process notes in `HISTORY.md`.

Example (`src/app.ts`):

```typescript
import { graphqlPlugin } from "./graphql/plugin.js";
import { env } from "./config/index.js";
```

## Consequences

- Clear place for new domains without a generic “layers” folder sprawl.
- Import paths look like runtime ESM; keep `.ts` files as the only application sources until a bundler is introduced (not planned for MVP).