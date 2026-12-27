# 12. Support US listings and USD only

**Status:** Accepted, not built yet

## Context
Supporting several currencies now would make Phase 1 bigger. Adding them
later could mean a painful migration if the database never stored a
currency.

## Decision
Only support US listings and USD in Phase 1, but store the currency on
every row anyway.

## Consequences
- Good: Phase 1 stays small.
- Good: adding currencies later won't need a painful migration.
- Bad: Canadian listings and other currencies can't be tracked in
  Phase 1.
- Bad: more currencies will still need exchange rates and a conversion
  step.
