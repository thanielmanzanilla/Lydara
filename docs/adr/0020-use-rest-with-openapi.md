# 20. Use REST with OpenAPI and generated types

**Status:** Accepted, not built yet

## Context
The frontend and backend have to agree on the shape of the data. GraphQL
is another option, but it's more to learn and gains little here.

## Decision
Build a REST API. FastAPI creates an OpenAPI document from it, and the
frontend's TypeScript types are generated from that document.

## Consequences
- Good: both sides get their types from one source.
- Good: if the two sides drift apart, the build fails.
- Bad: the types have to be generated again each time the API changes, or
  CI fails.
