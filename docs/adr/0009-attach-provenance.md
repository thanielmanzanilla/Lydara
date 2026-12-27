# 9. Attach the source to every number

**Status:** Accepted, not built yet

## Context
Every number in Lydara should be traceable. A bare number doesn't say
where it came from or how it was calculated.

## Decision
Send provenance with every financial number: its source, its time and
the method used to calculate it.

## Consequences
- Good: users can see where each number came from.
- Good: the Phase 2 AI can cite its sources.
- Good: each method has a version, so old and new results can be told
  apart if a formula changes.
- Bad: every response with financial numbers has to carry extra data.
- Bad: this is expensive to change later.
