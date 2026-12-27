# 5. Keep the domain layer pure

**Status:** Accepted, not built yet

## Context
The domain layer does all the financial math. If the math were mixed
with database calls, it would be harder to test.

## Decision
Write the domain in plain Python, using only the standard library. It
can't use the network, the database, the clock or environment variables.

## Consequences
- Good: the same input always gives the same answer, and tests are fast.
- Good: the Phase 2 AI tools can call these functions instead of doing
  math themselves.
- Bad: services have to load all the data first and pass it in, even the
  current time.
- Bad: this is expensive to change later.
