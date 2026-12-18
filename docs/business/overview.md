# Business overview

## Table of contents

- [Goals and objectives](#goals-and-objectives)
- [Main features](#main-features-functional-scope)
- [User roles](#user-roles)
- [Business workflows](#business-workflows)
- [Business rules and constraints](#business-rules-and-constraints)
- [Functional requirements](#functional-requirements)
- [Non-functional requirements](#non-functional-requirements-explicit-in-brief)
- [Open questions / TODOs](#open-questions--todos)
- [Technical recommendations](#technical-recommendations-not-requirements)

## Goals and objectives

- Deliver a **backend service** that, for a given **city or town**, evaluates and **ranks** how suitable the **next 7 days** are for a fixed set of activities.
- Use **Open-Meteo** as the weather data source.
- **Persist** weather data locally so the service does not call Open-Meteo on every client request; how data is modeled, stored, and refreshed is an intentional design problem.
- Submission should show **how the work was done** (reasoning, trade-offs, assumptions) and a **runnable service** with a short README (assignment text).
- Recruiter message adds: implementation in **TypeScript**, solution on **public GitHub**.

The brief is deliberately open-ended; assumptions should be documented where product clarification would normally happen.

## Main features (functional scope)

| Feature | Description (from assignment) |
|---------|----------------------------------|
| Location input | Accept a **city or town** (exact input shape not specified). |
| Forecast window | **Next 7 days** per location. |
| Activity rankings | Rank suitability for: **Skiing**, **Surfing**, **Outdoor sightseeing**, **Indoor sightseeing**. |
| Weather ingestion | Fetch from **Open-Meteo**; **persist** and reuse stored data. |
| API surface | **GraphQL** API on **Node.js** (assignment stack). |

**Out of scope (explicit):** front end / UI.

## User roles

| Role | Responsibility |
|------|----------------|
| API consumer | Calls the GraphQL API with a location and reads activity suitability rankings. |

No authentication, admin roles, or multi-tenant rules are described in the assignment.

## Business workflows

### Rank activities for a location (high level)

```mermaid
sequenceDiagram
  participant Client
  participant API as Backend GraphQL API
  participant Store as Persistent weather store
  participant OM as Open-Meteo

  Client->>API: Request rankings for city/town
  API->>Store: Load cached forecast for location/window
  alt Cache miss or stale beyond 6h TTL
    API->>OM: Fetch weather data
    API->>Store: Persist updated forecast
  end
  API->>API: Score activities per day
  API-->>Client: Per-day scores for next 7 days
```

See [engineering architecture](../engineering/architecture.md) for detailed flows. Geocoding: `searchLocations` then `activityRankings` with coordinates.

## Business rules and constraints

| Rule | Source |
|------|--------|
| Forecast horizon is **7 days** | Assignment |
| Activities are exactly the four listed | Assignment |
| Weather provider is **Open-Meteo** | Assignment |
| Data must be **persisted**; avoid per-request provider calls | Assignment |
| **GraphQL** + **Node.js** | Assignment |
| **TypeScript** + **GitHub** public repo | Recruiter message |
| No front end | Assignment |

## Functional requirements

1. **FR-1** — Accept a city or town identifier sufficient to obtain a weather forecast (input format: **OPEN QUESTION**).
2. **FR-2** — Return suitability **scores** (0–100 or `null` per day when data coverage is low) for each of the four activities, **one score per calendar day** for the next 7 days (implemented as `DayScore` in GraphQL).
3. **FR-3** — Integrate with Open-Meteo geocoding and daily forecast APIs (see `src/infrastructure/weather/open-meteo/`).
4. **FR-4** — Persist fetched weather data and serve from the store when fresh enough; lazy refresh and schema described in [ADR 005](../adr/005-weather-persistence.md).
5. **FR-5** — Expose functionality via **GraphQL**.

## Non-functional requirements (explicit in brief)

| ID | Requirement |
|----|-------------|
| NFR-1 | Quality of reasoning and engineering judgments matter more than feature volume. |
| NFR-2 | Document assumptions where requirements are open. |
| NFR-3 | Backend-only; no UI. |

Other NFRs (performance SLAs, availability, security): **not specified** — do not invent.

## Open questions / TODOs

| ID | Topic | Notes |
|----|--------|--------|
| OQ-1 | City/town resolution | Open-Meteo typically uses coordinates; geocoding provider and ambiguity (homonyms) not defined. |
| OQ-2 | Ranking definition | No formula or scale (e.g. 1–10 vs relative order per day) in the brief. |
| OQ-3 | Per-day vs aggregate | **Resolved:** **per-day only** — each activity returns `days: [DayScore!]!` (no single aggregate winner across the week). |
| OQ-4 | Storage technology | **Resolved:** SQLite + Prisma ([ADR 005](../adr/005-weather-persistence.md)). |
| OQ-5 | Cache refresh | **Resolved:** lazy refresh with 6h default TTL (`forecastCache` in `src/infrastructure/config/index.ts`); stale fallback on provider errors. |
| OQ-6 | GraphQL contract | **Resolved:** `Query.health`, `searchLocations(name, count?)`, `activityRankings(location: ForecastLocationInput!)` — see `src/api/graphql/schema.ts`. |
| OQ-7 | Retention / old data | **Resolved:** background [`ForecastCleanupJob`](../../src/application/jobs/forecast-cleanup.job.ts) deletes stale `DailyForecast` rows by forecast date (`forecastCleanup` in `app.constants.ts`); `ForecastLocation` rows kept. |
| OQ-8 | Surfing / Open-Meteo Marine | **Resolved for submission:** surfing uses wind and precipitation from the standard **forecast** API only. **Marine** (waves, swell) was not integrated — extra calls, rate limits, and coastal grid logic add volume without better demonstrating the skills this exercise targets (layered design, persistence, GraphQL, scoring). See [`surfing.scorer.ts`](../../src/domain/scorers/surfing.scorer.ts) and [NOTES.md](../../NOTES.md) §3. |

## Technical recommendations (not requirements)

These support the recruiter’s stack message and this repository setup; they are **not** mandated by the assignment document:

- Fastify HTTP server, **Mercurius** for GraphQL, **Zod** for config and input validation.
- Environment-based configuration via `dotenv`.

Implementation must still satisfy FR-1–FR-5 once design choices are made.