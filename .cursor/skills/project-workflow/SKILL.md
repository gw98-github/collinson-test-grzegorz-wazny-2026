---
name: project-workflow
description: >-
  Activity Weather API project conventions. Use for any work in activity-weather-api:
  follow ADRs, keep docs honest, append HISTORY.md after each user prompt.
---

# Activity Weather API workflow

## When to use

Any task in the `activity-weather-api` repository (implementation, docs, tooling, fixes).

## Git

- **Do not** `git push`, merge, or open/merge PRs unless the user explicitly asks.
- The user pushes and merges manually.

## Before coding

1. Read relevant files in `docs/business/` — assignment requirements, not assumptions.
2. Read applicable ADRs in `docs/adr/`.
3. Do not invent business rules; mark gaps as TODO or open questions in `docs/business/overview.md` or `NOTES.md`.

## While coding

- Match ADRs (structure, Zod, Mercurius, minimal dependencies).
- Prefer the smallest change that satisfies the request.
- Update business or ADR docs when decisions change.

## After each user prompt (required)

Append to **`HISTORY.md`**. Maintain the **Table of Contents** at the top. Do not edit prior entry summaries or prompts.

```markdown
---

## <Short step name>

<details>

<summary>Prompt</summary>

```` (four backticks if the prompt itself contains triple backticks)
<complete original user prompt, verbatim>
````

</details>

**Summary:** 2–3 sentences on what was done or decided.
```

## Submission context

Recruiter requires **TypeScript** and a **public GitHub** repo; assignment requires **Node.js** + **GraphQL**, Open-Meteo, persistence, no front end.