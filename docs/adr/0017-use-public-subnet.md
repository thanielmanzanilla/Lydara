# 17. Use a public subnet without a NAT gateway

**Status:** Accepted, not built yet

## Context
A server in a private subnet needs a NAT gateway to reach the internet.
A NAT gateway costs about $33 a month on its own, which is more than the
whole $20 budget.

## Decision
Put the server in a public subnet, with no NAT gateway.

## Consequences
- Good: it saves about $33 a month.
- Good: Terraform makes this cheap to change later.
- Bad: the server has a public address, so we have to lock it down. Only
  CloudFront may reach it, and SSH stays closed.
