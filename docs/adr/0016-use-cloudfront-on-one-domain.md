# 16. Use CloudFront on one domain

**Status:** Accepted, not built yet

## Context
The browser needs to reach both the frontend and the API. Putting the
API on its own hostname would mean setting up CORS, the browser's rules
for calls between different sites.

## Decision
Serve the frontend and the API through CloudFront on one domain.

## Consequences
- Good: HTTPS is free, and we don't have to buy a domain.
- Good: there's no CORS to set up.
- Bad: traffic from CloudFront to the server is plain HTTP. That's only
  acceptable because the demo data is fake, so it has to be fixed before
  real data goes on AWS.
