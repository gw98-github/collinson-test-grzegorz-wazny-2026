# ADR 003: Fastify plugins and GraphQL (Mercurius)

**Status:** Accepted

## Context

The assignment requires Node.js and GraphQL. Fastify is the HTTP framework for this repo; we need a maintained GraphQL integration.

## Decision

- **Fastify 5** as the HTTP server; **`buildApp()`** registers plugins and returns a configurable instance.
- **Mercurius** as the GraphQL engine (official Fastify ecosystem).
- GraphQL wiring in **`src/api/graphql/`** (TypeScript): `schema.ts`, `plugin.ts`, and Mercurius registration.
- **GraphiQL** enabled only when `NODE_ENV=development`.
- Resolvers stay thin: delegate to services in domain folders (e.g. `ranking/`, `weather/`).

No alternative GraphQL servers (Apollo standalone, etc.) unless this ADR is revised.

## Consequences

- Single process, low ceremony, good fit for a focused take-home service.
- Schema-first SDL in code for now; can split or codegen later if complexity grows.