# 7. Work out positions from transactions

**Status:** Accepted, not built yet

## Context
A position is how much of a security you own and what it cost. Storing
it in its own table means it could stop matching the transactions.

## Decision
Only store transactions. Work out positions by replaying the
transactions in order, and never save the result.

## Consequences
- Good: there's one source of truth.
- Good: history and realized gains come for free.
- Bad: the transactions have to be replayed to get a position.
- Bad: the database can't check that you never sell more than you own,
  because that rule spans many rows. The service has to check it.
- Bad: this is expensive to change later.
