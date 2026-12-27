# 15. Use EC2 with Docker Compose

**Status:** Accepted, not built yet

## Context
Lydara has to cost $20 a month or less on AWS. ECS, a load balancer and
RDS would cost about $45 to $50 a month.

## Decision
Run the app on one EC2 server with Docker Compose, with PostgreSQL in a
container. Build the ECS and RDS version later, as a lab.

## Consequences
- Good: it costs about $12 to $18 a month, which fits the budget.
- Good: Docker makes the app portable, so this is cheap to change later.
- Bad: there's only one server and no spare. If it breaks, we have to
  restore from a backup and could lose up to 24 hours of data.
- Bad: the server is small, so it could run out of memory.
