# 19. Deploy from GitHub Actions with OIDC

**Status:** Accepted, not built yet

## Context
GitHub Actions needs permission to deploy to AWS. Saving AWS access keys
in GitHub secrets would work, but those keys last a long time.

## Decision
Use OIDC, which gives GitHub Actions short-lived AWS credentials for
each deploy. Only the `main` branch can use the deploy role.

## Consequences
- Good: no long-lived AWS keys are stored anywhere.
- Bad: the OIDC provider and role have to be set up in AWS before the
  first deploy.
