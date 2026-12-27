# 4. Split the backend into layers

**Status:** Accepted, not built yet

## Context
A request has to be checked, run, calculated and saved. Putting all of
that inside route handlers would mix many jobs in one place.

## Decision
Use three layers: API, services and domain. Providers (which fetch
market data) and repositories (which read and write the database) sit
behind interfaces. Lower layers never import from higher ones.

## Consequences
- Good: each layer has one job, so it can be tested and changed alone.
- Good: a data provider can be swapped without touching the math.
- Bad: there are import rules to follow, and CI needs an extra tool
  (import-linter) to enforce them.
