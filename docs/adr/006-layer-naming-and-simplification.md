# ADR 006: Simplify domain and application abstractions

**Status:** Accepted

## Context

The initial architecture introduced several abstractions that added
complexity without providing enough value for the current application.

Examples included:

- Separate WeatherGateway and WeatherProvider interfaces.
- An ActivityScorerBase inheritance hierarchy.
- Multiple small domain files containing only a single type.
- Inconsistent persistence adapter organization.

## Decision

We decided to simplify the architecture while keeping the
API, Application, Domain and Infrastructure layers.

Specifically:

- Use a single WeatherGateway port.
- Replace the scorer class hierarchy with a simple ActivityScorer contract.
- Group related domain types and constants.
- Keep persistence implementations grouped by database technology.
- Follow consistent file naming conventions.

## Alternatives considered

- Keep the original abstractions for potential future extensibility.
- Introduce additional domain modules and service abstractions.

These options were rejected because they would increase complexity
without solving a current requirement.

## Consequences

- Less indirection and simpler dependency injection.
- Easier testing and navigation.
- Adding new providers or scoring strategies may require extending
  existing contracts rather than relying on inheritance.
- File naming conventions must be maintained consistently.
