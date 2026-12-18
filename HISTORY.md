# Project history

Lightweight log of prompts and decisions. New entries are appended for each project-related prompt.

## Table of contents

- [Initial project setup](#initial-project-setup)
- [GitHub push, run.sh, and documentation polish](#github-push-runsh-and-documentation-polish)
- [Open-Meteo discovery and HISTORY format](#open-meteo-discovery-and-history-format)
- [London skiing MVP](#london-skiing-mvp)
- [Four activities, no rank, no weathercode](#four-activities-no-rank-no-weathercode)
- [Template Method and scorer registry](#template-method-and-scorer-registry)
- [Location search and weather providers](#location-search-and-weather-providers)
- [Geocoding cities/towns filter](#geocoding-citiestowns-filter)
- [Empty search vs provider errors](#empty-search-vs-provider-errors)
- [Dynamic location and Zod validation](#dynamic-location-and-zod-validation)
- [ForecastLocation rankings input and Zod issue type](#forecastlocation-rankings-input-and-zod-issue-type)
- [Search result display names](#search-result-display-names)
- [Vitest scorer unit tests](#vitest-scorer-unit-tests)
- [GitHub Actions CI](#github-actions-ci)
- [Mercurius GraphQL validation errors](#mercurius-graphql-validation-errors)
- [Weather forecast persistence](#weather-forecast-persistence)
- [Simplicity diagrams and doc cleanup](#simplicity-diagrams-and-doc-cleanup)
- [Prisma 7 stable upgrade](#prisma-7-stable-upgrade)
- [Layered architecture refactor](#layered-architecture-refactor)
- [Layer naming and domain simplification](#layer-naming-and-domain-simplification)
- [Patterns doc and config/types tidy](#patterns-doc-and-configtypes-tidy)
- [Remove in-memory repository](#remove-in-memory-repository)
- [Forecast cleanup job](#forecast-cleanup-job)
- [PersistenceError and repository guards](#persistenceerror-and-repository-guards)
- [E2E suites and test matrix](#e2e-suites-and-test-matrix)
- [Demo repo review (lead perspective)](#demo-repo-review-lead-perspective)
- [Docs polish for reviewers](#docs-polish-for-reviewers)

---

## Initial project setup

<details>

<summary>Prompt</summary>

```
# Project Setup & Development Guidelines

I want you to initialize a new Node.js API project for a senior engineering recruitment assignment.

## 1. Project Context

The assignment requirements are described in the attached document:
c:\Users\Grzegorz\Downloads\lead-snr-engineer-test-062026.docx  and the message below:
Attached is the coding test for a Senior Software Engineer. You can complete this test in your own time, with your own method/approach. There are no right or wrong answers! The team is keen to see how you approach this challenge and, of course, get an idea of how robust your coding skills are. PLEASE NOTE - ASSESSMENT NEEDS TO BE DONE IN TYPESCRIPT
Also please note: The solution MUST be uploaded in Github.


First, read and analyze the document carefully. Treat it as the primary source of truth for business requirements.

**Project location:**

`E:\Służbowe\Edukacja`

## 2. Initial Tech Stack

Create an empty, properly configured Node.js project using:

- Node.js
- TypeScript
- Fastify
- GraphQL
- Zod
- fastify-type-provider-zod
- ESLint
- dotenv

Use current stable, mutually compatible package versions.

Configure the project with:
- TypeScript strict mode.
- A sensible ESLint configuration for TypeScript.
- Development scripts (including development mode with automatic reload).
- Build and production start scripts.
- Environment variable handling using dotenv.
- A clean and maintainable initial folder structure.

Do not implement any business logic or API functionality yet. The goal at this stage is to establish a clean foundation.

Avoid unnecessary dependencies, abstractions, boilerplate and configuration complexity.

## 3. Development History

Create a `HISTORY.md` file in the project root.

**Important: Every time I send a new prompt related to this project, automatically append a new entry to this file.**

Each entry should contain:

- Step name – short and descriptive.
- Original prompt – preserve my request.
- Summary – 2–3 sentences describing what was done, changed or decided.

Keep entries concise. Do not document every minor implementation detail.

You can use Markdown headings and collapsible sections (`<details>`) to keep the history readable.

The history should serve as a lightweight record of project evolution and decisions.

If possible, establish a reusable project-specific skill or workflow to ensure this happens automatically in future interactions. If that is not supported, follow this instruction as a persistent project convention.

Do not modify or rewrite previous history entries unless explicitly requested.

## 4. Documentation

Create a `docs/` directory containing two main areas:

### 4.1 Business Documentation

Start by analyzing the attached recruitment assignment and documenting its business requirements.

Focus on:
- Business goals and objectives.
- Main features and expected functionality.
- User roles and their responsibilities.
- Business workflows.
- Business rules and constraints.
- Functional requirements.
- Non-functional requirements, where explicitly specified.

You can organize the documentation into multiple Markdown files if that makes sense.

**Important rules:**
- The attached assignment is the primary source of truth.
- Do not invent requirements, assumptions or business rules.
- If information is missing or unclear, explicitly mark it as `TODO` or `OPEN QUESTION`.
- Clearly distinguish documented requirements from your own technical recommendations.
- Do not prematurely make implementation decisions based on assumptions.

I want to review this documentation before proceeding with implementation, so keep it easy to understand and modify. Also please create an empty file "QUESTIONS.md" where I will manually write my concerns and questions.

### 4.2 Technical Documentation (ADRs)

Create a technical documentation section containing Architecture Decision Records (ADRs).

These should define common engineering standards and architectural decisions for this particular project and tech stack.

Consider topics such as:
- Project structure and separation of concerns.
- TypeScript conventions and strict typing.
- Fastify architecture and plugin organization.
- GraphQL schema and resolver organization.
- Zod validation and type inference.
- Error handling and API error conventions.
- Configuration and environment variables.
- Logging.
- Testing strategy.
- Dependency management.
- Code quality and linting.

Each ADR should follow a consistent structure:

- Title and status.
- Context.
- Decision.
- Consequences.

Do not create unnecessary ADRs just for the sake of documentation. Focus on practical decisions that will actually guide development.

**These ADRs are important: treat them as project-wide engineering rules. The fewer ADRs, the better; focus on keeping them very general, but make sure they reflect the latest and best practices for this stack.**

Whenever implementing or modifying code in subsequent steps:
1. Consult the relevant ADRs.
2. Follow the established conventions.
3. If a new architectural decision is needed, propose a new ADR or update an existing one.
4. Do not silently introduce conventions that contradict existing decisions.

## 5. README.md

Create a README file in the project root containing:

- Project overview.
- Technology stack.
- Prerequisites.
- Installation instructions.
- Environment configuration.
- Development commands.
- Build and production execution commands.
- Project structure.
- Links to business documentation.
- Links to technical documentation and ADRs.
- Link to `HISTORY.md`.

Keep it concise and practical. It should allow another developer to clone the repository, install dependencies and run the project without additional guidance.

## 6. General Working Principles

Follow these principles throughout the project:

- **Think like a Senior/Lead Engineer.** Prioritize maintainability, simplicity, readability and sound engineering decisions.
- **Avoid overengineering.** Choose the simplest solution that satisfies the actual requirements.
- **No speculative implementation.** Do not invent business requirements or implement features that have not been requested or established.
- **Documentation matters.** Keep documentation synchronized with actual implementation and decisions.
- **Follow ADRs consistently.** They are the source of truth for technical conventions.
- **Keep me informed.** Briefly explain important decisions, especially when there are multiple reasonable approaches.
- **Ask when necessary.** If an important requirement is ambiguous and cannot safely be marked as TODO, ask me before making a decision.
- **Preserve existing work.** Do not overwrite or remove existing files or decisions without checking their purpose.

## 7. First Execution – Scope

For this initial task, perform only the following:

1. Read and analyze the recruitment assignment.
2. Initialize the Node.js + TypeScript project with the specified stack.
3. Create the initial folder structure.
4. Create `HISTORY.md` and document this initial step.
5. Create the initial business documentation based on the assignment.
6. Create the technical documentation with practical ADRs.
7. Create `README.md`.
8. Verify that dependencies install correctly, TypeScript compiles and ESLint runs.

Do not implement the actual API or business functionality yet.

At the end, provide a concise summary of:
- What was created.
- Important architectural decisions.
- Any TODOs or open questions.
- Commands to run the project.
- Any issues encountered.

*AND KEEP IT SIMPLE: LESS CODE, LESS DOCS, LESS ADRS, LESS LIBS = BETTER*
```

</details>

**Summary:** Created `activity-weather-api` with strict TypeScript, Fastify + Mercurius (GraphQL), Zod env validation, and ESLint flat config. Documented assignment requirements in `docs/business/` and four ADRs. Added a placeholder `health` GraphQL query only to prove wiring. Added `.cursor/skills/project-workflow` to append `HISTORY.md` on future prompts.

---

## GitHub push, run.sh, and documentation polish

<details>

<summary>Prompt</summary>

```
Please make the following changes to the existing project:

GitHub: Push the current project to https://github.com/gw98-github/collinson-test-grzegorz-wazny-2026. Check the existing Git configuration and remote history first. Never force-push or overwrite existing work. If there are conflicts, stop and ask me.

run.sh: Add a simple ./run.sh script that checks prerequisites, installs dependencies if needed, verifies environment configuration and starts the project in development mode. Fail clearly if something goes wrong.

HISTORY.md:

Add the complete original user prompt verbatim inside a fenced code block (not a summary).

Add a short 2–3 sentence summary of what was actually done.

Add and maintain a Table of Contents.

Never rewrite previous entries.

README.md: Add a Table of Contents and document installation, configuration, available commands, project structure and links to documentation and history.

Documentation: Review and update the entire docs/ directory. Ensure all source code examples and imports use TypeScript (.ts), correcting JavaScript references where appropriate. Keep technically valid .js references where necessary.

General rules:

Follow existing ADRs.

Keep everything simple. No overengineering or unnecessary dependencies.

Do not invent requirements; use TODO for unknowns.

Do not implement business functionality.
Finally: Run the available checks (TypeScript, ESLint, startup script), verify documentation links and confirm the GitHub push succeeded. Report any issues instead of silently ignoring them.

Update HISTORY.md as part of this task.
```

</details>

**Summary:** Added `run.sh`, expanded README and `docs/` (indexes, TOCs, TypeScript import guidance in ADR 001), and reformatted `HISTORY.md` with a table of contents and verbatim prompts. Initialized git, verified the GitHub remote was empty, and pushed the scaffold to `main`. Ran `npm run lint`, `npm run build`, and env validation via `run.sh` steps (full dev server not left running).

---

## Open-Meteo discovery and HISTORY format

<details>

<summary>Prompt</summary>

````
1. Starting from now, do not push and merge anything by yourself, I'll do it manually.
2. In the @activity-weather-api/HISTORY.md use always pattern:
---
## //title
<details>

<summary>Prompt</summary>

```
//prompt
```

</details>

**Summary:** //summary
3. https://open-meteo.com  here is a data provider for a weather that I will use in exercise. Please help me answer questions that I left in 3. External API discovery. in @activity-weather-api/NOTES.md , do not fill the table, please give me answers here and I'll double check it. Try to focus on getting "Answer" and "Example". If external API has something like a sandbox, generate example requests that I can use in my case.
````

</details>

**Summary:** Documented no-agent git push/merge policy, locked `HISTORY.md` entry shape in the project workflow skill, and researched Open-Meteo (Geocoding, Forecast, Marine APIs) with copy-paste example requests for the user to validate against `NOTES.md` section 3—without editing that table.

---

## London skiing MVP

<details>

<summary>Prompt</summary>

```
Create MVP based on those rules:
Rules:

One city - London. Get data about location and hardcode them.  (use 3.2. step A)

Request for forecast weather for the next 7 days (use 3.2. step B)

Focus on skiing only, but if user asks for other activities return empty score (Suggest an interface/type response model)

Score should be calculated by weighted average of: temperature_2m_max/min, snowfall_sum, rain_sum, sunshine_duration, windspeed_10m_max, windgusts_10m_max and weathercode - suggest values

Create simple files (Use patterns that comply with SOLID and are separated from query logic and data operations.)

Do not add tests

Do not store the data

Use graphQL

Don't add unnecessary code - make it as simple as possible
```

</details>

**Summary:** Implemented `activityRanking` GraphQL query for hardcoded London: Open-Meteo daily forecast fetch, skiing weighted subscores in `skiing.score.ts`, and ranks per day. Other activities return `supported: false` with empty `days`. No persistence or tests.

---

## Four activities, no rank, no weathercode

<details>

<summary>Prompt</summary>

```
1. remove rank entirely
2. Remove weather score entirely to make algoritm simplier.
3. Resolver should contain a list of activities instead of 1 activity, also use ACTIVITIES type instead of listing it manually
4. Add comment about how the algoritm works in a few words and why it works like that.
5. Extend app for 3 other activities
```

</details>

**Summary:** Replaced `activityRanking` with `activityRankings` returning all `ACTIVITIES`; GraphQL enum is generated from the same constant. Dropped rank and `weathercode`; added surfing, outdoor, and indoor scorers (indoor = inverse of outdoor). One-line comments describe each weighted-average model.

---

## Template Method and scorer registry

<details>

<summary>Prompt</summary>

```
Step 1
Ok, now I'd like you to wrap current solution with two patterns:
1. template metod - abstract with compute metho
2. strategy + registry - map with activity instances, and getActivityRankings doesnt change when adding new activities.

Please create /activities with: activity-scorer.base.ts, weighted-score.ts, registry.ts, compute-activity-score.ts

and inside of /activities add /scorers for each activity


Step 2.
I want to cover the case when some parameters are missing - please create logic if .75 of the weigth is provided -> calculate score, if there is less -> return null. Make this 0.75 be easly editable in global config.

Step 3.
Round the score to whole numbers
```

</details>

**Summary:** Moved scoring into `src/activities/` (`ActivityScorerBase` template method + per-activity strategies and registry). `getActivityRankings` iterates `getAllScorers()` only. Partial factors use `scoringConfig.minWeightCoverage` (0.75), renormalized weighted average, and integer rounding; `score` may be null in API types and GraphQL.

---

## Location search and weather providers

<details>

<summary>Prompt</summary>

```
Implement Location search + weather provider architecture: GraphQL searchLocations, WeatherProvider port + Open-Meteo adapter, ProviderChain (CoR), LocationNotFoundError, refactor forecast through chain.
```

</details>

**Summary:** Added `searchLocations` GraphQL query and `src/weather/providers/` (abstract `WeatherProvider`, `OpenMeteoAdapter`, `ProviderChain` with TODO for more providers). Unified `Location` type; rankings fetch forecast via `weatherProviderChain`. Zero geocoding hits throw `LocationNotFoundError`, mapped to `LOCATION_NOT_FOUND` in GraphQL.

---

## Geocoding cities/towns filter

<details>

<summary>Prompt</summary>

```
Filter geocoding to cities and towns (GeoNames feature codes): allowlist PPL/PPLA*/PPLC/PPLG/PPLL, filter in our API (Open-Meteo has no feature_code param), over-fetch 50 then slice to client count; config for defaults.
```

</details>

**Summary:** Open-Meteo cannot filter by feature code; added `geonames-populated-place-codes` allowlist and post-filter in `geocoding.mapper`. Adapter requests `providerFetchCount` (50) rows, returns up to client `count` (`geocodingConfig.defaultResultCount` default). Empty after filter still returns `LOCATION_NOT_FOUND`.

---

## Empty search vs provider errors

<details>

<summary>Prompt</summary>

```
Do not send error when not found a city if external API was correct but no data; return empty list. Add handler for external API fail / 429 and other errors in the reply.
```

</details>

**Summary:** `searchLocations` returns `[]` when geocoding succeeds with no populated places (or empty query). Replaced `LocationNotFoundError` with `WeatherProviderError` for upstream HTTP failures; GraphQL maps it to `WEATHER_PROVIDER_ERROR` with `upstreamStatus` (HTTP 429 when applicable).

---

## Dynamic location and Zod validation

<details>

<summary>Prompt</summary>

```
execute the plan
```

</details>

**Summary:** Removed hardcoded London (`src/locations/london.ts`). `searchLocations` returns slim **`PlaceRef`** (`name`, `latitude`, `longitude`); `activityRankings(location: ActivityLocationInput!)` takes client coordinates from search. Forecast port uses **`ForecastLocation`** (lat/lon only). Zod schemas + `ValidationError` → GraphQL **`BAD_USER_INPUT`** with `issues` (HTTP 400). Updated README and ADR 002.

---

## ForecastLocation rankings input and Zod issue type

<details>

<summary>Prompt</summary>

```
1. Fix ZodIssue deprecated in validation.error.ts
2. city name is not needed in activityRankings, use ForecastLocation
```

</details>

**Summary:** `ValidationError.issues` typed as `z.core.$ZodIssue[]` (Zod 4). `activityRankings` input is **`ForecastLocationInput`** (latitude/longitude only); rankings response `location` label is `"lat,lon"`. Shared `forecastLocationSchema` in GraphQL validation.

---

## Search result display names

<details>

<summary>Prompt</summary>

```
When there is more than one result in searchLocations, return name as "name, country, admin1, admin2, admin3, admin4" skipping missing fields.
```

</details>

**Summary:** Extended Open-Meteo geocoding types with `admin2`–`admin4`. `formatPlaceDisplayName` joins non-empty parts; mapper applies it when the filtered result set has length &gt; 1, otherwise returns plain `name`.

---

## Vitest scorer unit tests

<details>

<summary>Prompt</summary>

```
Now its time for unit tests for scorers. Please add vitest. Cover all cases: Missing all params, Missing some below/above minWeightCoverage, All parameters, Weird numbers. If something is good to unify, simplify or change, let me know
```

</details>

**Summary:** Added **Vitest** (`npm test`, `test:watch`), `weighted-score.test.ts` for coverage math, and parameterized `scorers.test.ts` for all four scorers. Build excludes `__tests__`. ADR 004 and README updated.

---

## GitHub Actions CI

<details>

<summary>Prompt</summary>

```
Please add tests for ci/cd on github actions and on push. 100% success rate is needed.
```

</details>

**Summary:** Added `.github/workflows/ci.yml` (every push/PR: `npm ci`, lint, test, build on Node 20). Local **`npm run ci`** mirrors the pipeline. README and ADR 004 updated.

---

## Mercurius GraphQL validation errors

<details>

<summary>Prompt</summary>

```
Fix Mercurius GraphQL validation error handling. Inspect MER_ERR_GQL_VALIDATION and extract the original GraphQL validation messages instead of returning the generic "Graphql validation error". Preserve existing error handling, HTTP statuses and TypeScript strict typing. Add tests for invalid arguments and missing required arguments.
```

</details>

**Summary:** `formatGraphqlErrors` unwraps **`MER_ERR_GQL_VALIDATION`** nested `errors` (same idea as Mercurius default formatter), keeps **400** and Zod/provider mapping unchanged. Added unit + HTTP tests for missing required args, invalid fields, and Zod `BAD_USER_INPUT`.

---

## Simplify GraphQL validation error handling

<details>

<summary>Prompt</summary>

```
I think you overcomplicated it, please simplify it
```

</details>

**Summary:** Dropped `mercurius-validation.ts` and the extra unit test file; Mercurius unwrap is a small helper inline in `graphql/errors.ts` (check `originalError.errors` array, same as Mercurius default). HTTP tests kept.

---

## Weather forecast persistence

<details>

<summary>Prompt</summary>

```
(Persistence plan approved: Prisma, TTL in config.) verify if everything was finished — execution stopped mid-way; finish what was not done.
```

</details>

**Summary:** Completed SQLite + **Prisma** forecast cache: `ForecastRepository` port, `PrismaForecastRepository`, `ForecastCacheService` (TTL from `forecast-cache.ts` / `FORECAST_TTL_HOURS`, stale fallback), rankings wired via Mercurius context. Squashed to a **single** migration; removed duplicate repos/migrations from interrupted run. Tests: cache policy + Prisma round-trip; CI runs migrations. **ADR 005**; README and `run.sh` updated.

---

## Simplicity diagrams and doc cleanup

<details>

<summary>Prompt</summary>

```
Implement simplicity plan: unified config, sqlite folder, diagrams, fixes, OQ-3/OQ-6, db inspect docs.
```

</details>

**Summary:** Single [`src/config/index.ts`](src/config/index.ts) (`env`, `geocoding`, `scoring`, `forecastCache`); TTL only in config. SQLite adapter under `src/storage/sqlite/` (`SqliteForecastRepository`). [`docs/engineering/architecture.md`](docs/engineering/architecture.md) with flow + sequence diagrams; `npm run db:studio`. Fixed `WeatherProviderError` test args and vitest global setup typing. OQ-3 per-day, OQ-6 queries resolved in business overview.

---

## Prisma 7 stable upgrade

<details>

<summary>Prompt</summary>

```
Use the newest stable version of prisma
```

</details>

**Summary:** Upgraded to **Prisma 7.10.1** (stable; not 8.x RC). Added [`prisma7.config.ts`](prisma7.config.ts) for datasource URL; removed `url` from `schema.prisma`. Runtime `PrismaClient` via `@prisma/adapter-better-sqlite3` in [`database.ts`](src/storage/sqlite/database.ts). Repository test uses `createPrismaClient()`. **ADR 005**, README, and architecture inspect section updated. `npm run ci` green.

---

## Layered architecture refactor

<details>

<summary>Prompt</summary>

```
Refactor the project into a clean, consistent structure based on Domain, Application, Infrastructure and API layers.

Separate business logic, interfaces/ports, external providers, database adapters and GraphQL. Preserve existing functionality and tests. Update imports and dependencies accordingly.

Keep it lightweight. Avoid unnecessary abstractions, new dependencies or business logic changes. Update project documentation.
```

</details>

**Summary:** Reorganized `src/` into **domain** (types + scorers), **application** (ports, cache/search/ranking services, errors), **infrastructure** (config, SQLite, Open-Meteo, `ProviderChain`), and **api** (Fastify + GraphQL). Composition in [`api/app.ts`](src/api/app.ts); `searchLocations` receives `weather` from GraphQL context. **ADR 001**, architecture diagrams, README, and related ADR path links updated. `npm run ci` green (39 tests).

---

## Layer naming and domain simplification

<details>

<summary>Prompt</summary>

```
Refactor the current project structure according to the proposed simplified structure:
1. Keep the four layers: API, Application, Domain and Infrastructure.
2. Simplify Domain by removing unnecessary abstractions and base classes of there are any.
3. Group related types and constants into clearly named .types.ts and .constants.ts files.
4. Use consistent naming conventions: .service.ts, .scorer.ts, .repository.ts, .adapter.ts, .mapper.ts, .utils.ts.
5. Remove duplicate or redundant interfaces, especially weather ports.
6.  Group persistence implementations consistently (SQLite and in-memory).
7. Preserve existing functionality, tests and dependency direction.

Documentation:
Create a new ADR documenting these architectural and naming conventions, including the reasoning behind them. Follow the existing ADR format and update relevant documentation indexes.

Keep the architecture pragmatic and avoid unnecessary files, abstractions or dependencies. Do not introduce unrelated changes.
```

</details>

**Summary:** Consolidated domain into `*.types.ts` / `*.constants.ts` / `scoring.utils.ts` and `domain/scorers/*.scorer.ts` with plain `ActivityScorer` (no base class). Single [`WeatherGateway`](src/application/ports/weather.gateway.ts) port; [`weather-gateway.chain.ts`](src/infrastructure/weather/weather-gateway.chain.ts). Persistence under `sqlite/` and `in-memory/`; `app.constants.ts` for tuneables. **ADR 006**; ADR README, 001, 004, 005, architecture, README updated. `npm run ci` green.

---

## Patterns doc and config/types tidy

<details>

<summary>Prompt</summary>

```
1. minWeightCoverage should be in app.constants.ts
2. Put types in domain to separated folder /types
3. what is in memory repository for?
4. please brefly describe what patterns did I use and why in @activity-weather-api/docs/engineering/architecture.md you can list them in the table with files, reasons etc. Reasons you can find in @activity-weather-api/NOTES.md and other docs
```

</details>

**Summary:** Moved `scoring.minWeightCoverage` to [`app.constants.ts`](src/infrastructure/config/app.constants.ts); domain types under [`domain/types/`](src/domain/types/). Documented in-memory repo as test-only adapter in architecture patterns table + ADR 005. Added **Patterns used** table to [`architecture.md`](docs/engineering/architecture.md). `npm run ci` green.

---

## Remove in-memory repository

<details>

<summary>Prompt</summary>

```
So remove In-memory repository too
```

</details>

**Summary:** Deleted `infrastructure/persistence/in-memory/`. `ForecastCacheService` tests use an inline `ForecastRepository` stub in the test file. Architecture, ADR 005/006, README updated.

---

## Forecast cleanup job

<details>

<summary>Prompt</summary>

```
Implement a background ForecastCleanupJob that periodically removes expired weather forecasts. (Structure: application/jobs, ForecastRepository port, sqlite impl, app.constants, buildApp start/stop; interval 24h, retention 2 days; no overlap; log failures; keep ForecastLocation rows.)
```

</details>

**Summary:** [`ForecastCleanupJob`](src/application/jobs/forecast-cleanup.job.ts) + `deleteDailyForecastsBefore` on repository; `forecastCleanup` in app constants; wired in [`api/app.ts`](src/api/app.ts) (skipped in test). Tests for job and sqlite deletion. Architecture, README, overview OQ-7, ADR 005, HISTORY. `npm run ci` green (44 tests).

---

## PersistenceError and repository guards

<details>

<summary>Prompt</summary>

```
Now its time to also cover persistance erros, please create PersistenceError and cover edge cases and erros with throws.
```

</details>

**Summary:** Added [`PersistenceError`](src/application/errors/persistence.error.ts) with `runPersistence`; SQLite repo validates dates/duplicates/`fetchedAt` and wraps Prisma failures; GraphQL maps `PERSISTENCE_ERROR` → HTTP 503. Tests for repo, cache fallback, and error formatter. ADR 004 + architecture updated.

---

## E2E suites and test matrix

<details>

<summary>Prompt</summary>

```
Test coverage audit and three e2e suites — implement plan (location search, rankings+persistence, lifecycle+cleanup; live Open-Meteo script optional).
```

</details>

**Summary:** Documented unit/integration gaps in [`architecture.md`](docs/engineering/architecture.md). Added three e2e suites under [`src/api/__tests__/e2e/`](src/api/__tests__/e2e/) with fixtures + fetch mock; `buildApp({ enableForecastCleanupOnListen })`; Vitest `fileParallelism: false`; `npm run test:integration:live`. ADR 004 + README updated. `npm run ci` green (59 tests).

---

## Docs and bootstrap tidy

<details>

<summary>Prompt</summary>

```
Architecture cleanup diagram; README structure/GraphiQL; tsconfig process types; remove src/index.ts; consolidate Fastify/Mercurius d.ts; fix Prisma mock types in tests.
```

</details>

**Summary:** Layer diagram includes cleanup; removed request-wiring section. README: Commands removed, project layout as table, GraphiQL examples, `NOTES.md`. Deleted `src/index.ts`; entry `src/api/index.ts`. [`graphql/augmentations.d.ts`](src/api/graphql/augmentations.d.ts). tsconfig includes scripts/d.ts/vitest setup. Prisma test stubs use `unknown`. `npm run ci` green.

---

## Demo repo review (lead perspective)

<details>

<summary>Prompt</summary>

```
Please go through the whole app and let me know what  can I improve / simplify / cover / clear etc. Do not go super deep into every line, better focus on ideas as you would be lead / senior and you would like to present this as a repo for demo
```

</details>

**Summary:** Lead-level demo review delivered in chat: reviewer journey, doc fixes (missing `QUESTIONS.md`), scoring narrative, test/doc polish, optional simplifications — no code changes in this step.

---

## Docs polish for reviewers

<details>

<summary>Prompt</summary>

````
1. Remove linked QUESTIONS.md
2. Remove marine from docs or just describe that I didn't add it because of the higher volume and small value in showing my skills
3. Add npm run ci to README 
4. For me NOTES + architecture is a core, other can be listed in the 2nd order together: Six ADRs + long HISTORY.md ...
5. Add this as an argument for Prisma7 The project uses Prisma 7 with the `better-sqlite3` driver adapter ...
6. 
````

</details>

**Summary:** Removed all `QUESTIONS.md` links; documented Marine omission (OQ-8, NOTES §3). README: Prisma 7/persistence paragraph, local `npm run ci`, doc tiers (NOTES + architecture first). Updated `docs/README.md`, architecture layout table, workflow skill.
