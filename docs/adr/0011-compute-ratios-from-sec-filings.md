# 11. Calculate ratios from SEC filings

**Status:** Accepted, not built yet

## Context
Lydara will show ratios such as P/E and net margin. We could use
ratios from a data provider, but then we'd depend on that vendor.

## Decision
Calculate the ratios ourselves from raw SEC filings.

## Consequences
- Good: we can show and test every formula.
- Good: we don't depend on any one vendor.
- Bad: companies use different names for the same value, so we need a
  mapping file with fallbacks.
- Bad: if a filing is missing a value, the ratio shows "not available".
