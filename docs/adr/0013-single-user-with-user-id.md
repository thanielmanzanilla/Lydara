# 13. Support one user, but store a user ID

**Status:** Accepted, not built yet

## Context
Only one person uses Lydara in Phase 1, so there's no login. Phase 2
will add accounts. With no user in the database at all, that would mean
rewriting the schema.

## Decision
Support a single user, but put a `user_id` on every row that belongs to
a user.

## Consequences
- Good: adding login later doesn't need a schema rewrite.
- Bad: there's no login yet, so real data has to stay on the laptop and
  can't go to the cloud.
- Bad: every owned row carries a `user_id`, even though there's only one
  user.
