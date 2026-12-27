# 8. Use average cost

**Status:** Accepted, not built yet

## Context
To work out the gain on a sale, Lydara needs to know what the sold
shares cost. There are several ways to do this, such as average cost,
first-in-first-out and tax lots.

## Decision
Use average cost: the total cost divided by the shares held. Fees on
buys count as part of the cost.

## Consequences
- Good: it's the simplest correct method.
- Good: it's the method Canadian tax rules use.
- Bad: Phase 1 can't show gains by first-in-first-out or tax lots. Those
  have to wait until later.
