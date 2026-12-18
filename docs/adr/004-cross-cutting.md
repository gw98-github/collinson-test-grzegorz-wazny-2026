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

- **Vitest** (`npm test`) for unit tests, SQLite repository tests, and **HTTP e2e** suites under `src/api/__tests__/e2e/` (`buildApp` + `app.inject`, mocked Open-Meteo `fetch`). Scorers under `src/domain/scorers/__tests__/`.
- Forecast cache policy tests under `src/application/services/__tests__/`; GraphQL validation under `src/api/graphql/__tests__/`.
- **Optional live integration** (not in CI): `npm run test:integration:live` hits real Open-Meteo geocoding and forecast endpoints (`scripts/live-open-meteo-integration.ts`).
- Vitest uses `fileParallelism: false` so suites share one `test.db` safely.
- **GitHub Actions** (`.github/workflows/ci.yml`): on every push/PR, run **`npm run ci`** steps (`lint` → `test` → `build`) on Node 20.
- Local bootstrap: **`./run.sh`** (prerequisites, deps, `.env`, dev server).

### Dependencies

- Prefer built-ins and existing stack packages; justify new dependencies in `HISTORY.md` or an ADR amendment.

## Consequences

- Few moving parts at bootstrap; testing and CI conventions will be filled in as features land.