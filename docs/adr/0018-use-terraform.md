# 18. Use Terraform for all infrastructure

**Status:** Accepted, not built yet

## Context
Lydara needs many AWS resources. Clicking them together in the console
is one option, and AWS CDK is another.

## Decision
Describe all infrastructure in Terraform files. Don't create resources
by hand, except for a one-time setup step.

## Consequences
- Good: it's the industry standard.
- Good: it can rebuild everything in a fresh account in minutes.
- Bad: the first setup step still has to be run by hand.
- Bad: Terraform keeps a state file, which we have to store in S3.
