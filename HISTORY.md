# Project history

Lightweight log of prompts and decisions. New entries are appended for each project-related prompt.

## Table of contents

- [Initial project setup](#initial-project-setup)
- [GitHub push, run.sh, and documentation polish](#github-push-runsh-and-documentation-polish)

---

## Initial project setup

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

**Summary:** Created `activity-weather-api` with strict TypeScript, Fastify + Mercurius (GraphQL), Zod env validation, and ESLint flat config. Documented assignment requirements in `docs/business/` and four ADRs. Added a placeholder `health` GraphQL query only to prove wiring. Added `.cursor/skills/project-workflow` to append `HISTORY.md` on future prompts.

---

## GitHub push, run.sh, and documentation polish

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

**Summary:** Added `run.sh`, expanded README and `docs/` (indexes, TOCs, TypeScript import guidance in ADR 001), and reformatted `HISTORY.md` with a table of contents and verbatim prompts. Initialized git, verified the GitHub remote was empty, and pushed the scaffold to `main`. Ran `npm run lint`, `npm run build`, and env validation via `run.sh` steps (full dev server not left running).