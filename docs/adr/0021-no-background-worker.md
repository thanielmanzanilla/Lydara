# 21. Don't use a background worker

**Status:** Accepted, not built yet

## Context
Lydara has to refresh prices and run nightly jobs. Celery and Redis
could do this, but they're two more moving parts to run.

## Decision
Don't use a background worker in Phase 1. Refresh prices through the
cache when someone asks for them, and run nightly jobs with simple timers
on the server.

## Consequences
- Good: there are fewer parts to run.
- Bad: when a saved price is too old, the request has to wait for the
  provider.
- Bad: the timers live on the server, so scheduled jobs will need a new
  home if the app moves to ECS.
