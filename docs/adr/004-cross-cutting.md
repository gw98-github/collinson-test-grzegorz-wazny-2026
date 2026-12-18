# ADR 004: Configuration, errors, logging, testing

**Status:** Accepted

## Context

Cross-cutting concerns should stay minimal but consistent across the codebase.

## Decision

### Configuration

- **dotenv** loads `.env` in development; production should use real environment variables.
- Document variables in `.env.example`. Parsed and validated via Zod in `src/config/env.ts`.

### Logging

- Use **Fastify’s built-in logger** (`logger: true`). No extra logging library unless a concrete need appears.

### Errors

- **GraphQL:** map domain failures to `GraphQLError` with stable `extensions.code` in `graphql/errors.ts`; avoid leaking stack traces to clients in production.
- **Validation:** Zod failures → 400-style semantics for HTTP routes; GraphQL → `BAD_USER_INPUT` style extensions where appropriate.
- Reusable domain error classes live under `src/errors/` (e.g. `WeatherProviderError` for upstream HTTP failures).

### Testing

- **TODO:** add a test runner when behavior is implemented (Vitest or Node test runner). Prioritize unit tests for ranking logic and weather/cache edge cases.
- Run **`npm run lint`** and **`npm run build`** before release; CI pipeline **TODO**.
- Local bootstrap: **`./run.sh`** (prerequisites, deps, `.env`, dev server).

### Dependencies

- Prefer built-ins and existing stack packages; justify new dependencies in `HISTORY.md` or an ADR amendment.

## Consequences

- Few moving parts at bootstrap; testing and CI conventions will be filled in as features land.