# 14. Run only demo mode on AWS

**Status:** Accepted, not built yet

## Context
Free data plans are for personal use, and Phase 1 has no login. A
public site with live data would go against the licences, and we'd have
to build login first.

## Decision
Run demo mode on AWS, with a sample portfolio and saved prices. Only use
live data in local mode, on the laptop.

## Consequences
- Good: it respects the data licences.
- Good: we don't have to build login now.
- Bad: visitors to the public site only see sample data, not live prices.
