# ADR 002: TypeScript strict mode and Zod

**Status:** Accepted

## Context

The assessment must be TypeScript. Runtime validation is needed for config and future GraphQL arguments without duplicating types.

## Decision

- **TypeScript `strict: true`** in `tsconfig.json`; production build via `tsconfig.build.json` → `dist/`.
- **Zod** for:
  - Environment variables (`src/infrastructure/config/index.ts` → `env`).
  - Request/query inputs when using Fastify routes or validated payloads.
- **fastify-type-provider-zod** on **encapsulated route plugins** (not the root app): global Zod serializers break Mercurius `/graphql` response schemas.
- Prefer **`import type`** for type-only imports (ESLint enforced).
- Avoid `any`; use `unknown` and narrow when needed.

GraphQL arguments are validated with Zod in resolver boundaries (`src/api/graphql/validation/schemas.ts`, `parse-args.ts`); inferred types feed services. Do not maintain parallel hand-written arg types that drift from schemas.

## Consequences

- Invalid configuration fails fast at startup.
- Slight verbosity for Zod schemas pays off in inferred types and consistent errors.