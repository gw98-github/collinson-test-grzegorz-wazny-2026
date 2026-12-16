---
name: project-workflow
description: >-
  Activity Weather API project conventions. Use for any work in activity-weather-api:
  follow ADRs, keep docs honest, append HISTORY.md after each user prompt.
---

# Activity Weather API workflow

## When to use

Any task in the `activity-weather-api` repository (implementation, docs, tooling, fixes).

## Before coding

1. Read relevant files in `docs/business/` — assignment requirements, not assumptions.
2. Read applicable ADRs in `docs/adr/`.
3. Do not invent business rules; mark gaps as TODO or OPEN QUESTION in docs or `QUESTIONS.md`.

## While coding

- Match ADRs (structure, Zod, Mercurius, minimal dependencies).
- Prefer the smallest change that satisfies the request.
- Update business or ADR docs when decisions change.

## After each user prompt (required)

Append a new section to **`HISTORY.md`** at the project root. Do not edit prior entries.

Maintain a **Table of Contents** at the top of `HISTORY.md` (links to each `##` entry).

Use this shape for new entries (append only; do not edit prior summaries):

```markdown
## <Short step name>

\`\`\`
<complete original user prompt, verbatim>
\`\`\`

**Summary:** 2–3 sentences on what was done or decided.
```

## Submission context

Recruiter requires **TypeScript** and a **public GitHub** repo; assignment requires **Node.js** + **GraphQL**, Open-Meteo, persistence, no front end.