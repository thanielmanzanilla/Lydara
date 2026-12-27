# 1. Use PostgreSQL

**Status:** Accepted

## Context
Lydara stores securities, transactions, a watchlist and cached prices.
This data fits in tables that link to each other, and money values have
to be exact.

## Decision
Use PostgreSQL 17. It runs in Docker during development.

## Consequences
- Good: the NUMERIC type stores money exactly, with no rounding errors
  from floats.
- Good: it's widely used and runs on AWS, so development and production
  can use the same database.
- Bad: it needs its own server, so there's more to set up, run and back
  up than with SQLite, which is just a file.
