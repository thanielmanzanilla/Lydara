# 6. Use exact decimals for money

**Status:** Accepted, not built yet

## Context
Floats can't store 0.1 exactly, so sums slowly drift by cents. Money in
Lydara has to be exact.

## Decision
Use `Decimal` in Python, `NUMERIC` in PostgreSQL and strings in JSON.
Only round when sending a response.

## Consequences
- Good: money stays exact from the database to the browser.
- Bad: numbers reach the frontend as strings, so it has to convert them
  before drawing a chart.
- Bad: this is expensive to change later.
