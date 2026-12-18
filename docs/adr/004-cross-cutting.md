# ADR 004: Configuration, errors, logging, testing

**Status:** Accepted

## Context

Cross-cutting concerns should stay minimal but consistent across the codebase.

## Decision

### Configuration

- **dotenv** loads `.env` in development; production should use real environment variables.
- Document variables in `.env.example`. Parsed via Zod in `src/infrastructure/config/index.ts` (`env` object). Tuneables (geocoding, cache TTL, `scoring.minWeightCoverage`) live in `src/infrastructure/config/app.constants.ts`.

### Logging

- Use **Fastify’s built-in logger** (`logger: true`). No extra logging library unless a concrete need appears.

### Errors

- **GraphQL:** map domain failures to `GraphQLError` with stable `extensions.code` in `graphql/errors.ts`; avoid leaking stack traces to clients in production.
- **Validation:** Zod failures → 400-style semantics for HTTP routes; GraphQL → `BAD_USER_INPUT` style extensions where appropriate.
- Reusable application error classes live under `src/application/errors/` (e.g. `WeatherProviderError`, `PersistenceError`).

### Testing

- **Vitest** (`npm test`) for unit tests; scorer and scoring utils under `src/domain/scorers/__tests__/`.
- Forecast cache policy tests under `src/application/services/__tests__/`; SQLite repository round-trip under `src/infrastructure/persistence/sqlite/__tests__/`.
- **TODO:** integration tests for live Open-Meteo HTTP edge cases.
- **GitHub Actions** (`.github/workflows/ci.yml`): on every push/PR, run **`npm run ci`** steps (`lint` → `test` → `build`) on Node 20.
- Local bootstrap: **`./run.sh`** (prerequisites, deps, `.env`, dev server).

### Dependencies

- Prefer built-ins and existing stack packages; justify new dependencies in `HISTORY.md` or an ADR amendment.

## Consequences

- Few moving parts at bootstrap; testing and CI conventions will be filled in as features land.