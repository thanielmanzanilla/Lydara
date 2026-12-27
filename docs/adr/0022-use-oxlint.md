# 22. Use Oxlint

**Status:** Accepted

## Context
The frontend needs a linter to catch mistakes in the TypeScript and
React code. It runs in CI on every pull request. The main options are
ESLint and Oxlint.

## Decision
Use Oxlint instead of ESLint.

## Consequences
- Good: it's much faster than ESLint.
- Bad: it has fewer rules and plugins than ESLint, so it may miss some
  mistakes that ESLint would catch.
