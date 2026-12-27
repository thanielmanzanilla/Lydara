# 3. Use one app split into modules

**Status:** Accepted, not built yet

## Context
Lydara has several features, such as the portfolio, watchlist and
calculator. They could be separate services, but that adds network calls
and more deploys, and Lydara doesn't have the scale to need them.

## Decision
Build one FastAPI app, split into one module per feature. Modules only
talk to each other through their service functions.

## Consequences
- Good: there's one deploy and one database, and refactoring is easy.
- Good: clear module boundaries keep a later split into services possible.
- Bad: everything ships together, so one feature can't be deployed on its
  own.
- Bad: a module can't take a shortcut and read another module's tables.
