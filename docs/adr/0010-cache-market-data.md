# 10. Read market data from the cache first

**Status:** Accepted, not built yet

## Context
Free data plans limit how many calls we can make, and providers
sometimes go down. Calling a provider on every request would hit both
problems.

## Decision
Look in the cache first, and only call the provider when the saved data
is too old. If the provider fails, return the old value and mark it as
stale.

## Consequences
- Good: Lydara makes fewer calls, which helps it stay under the limits.
- Good: saved prices still show when a provider is down.
- Bad: a price can be up to 15 minutes old while the market is open, or
  older if the provider is down.
- Bad: if nothing is saved yet and the provider is down, the request
  fails.
