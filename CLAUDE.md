# CLAUDE.md

Lydara is a desktop-first web app for researching US stocks and ETFs, tracking a personal portfolio, and learning the math of investing. Every number must be traceable to its source and formula.

The design lives in `docs/architecture.md`. Read it before changing structure.

Status: milestone M0 (repo setup). No application code or build commands yet.

## How to work

1. Work on one milestone at a time, in the order of section 16 of `docs/architecture.md`. Before writing code, propose a short plan (files to add or change, tests to write) and wait for approval.
2. Keep each change small enough to review in one sitting. Open one pull request per logical step.
3. End every change with a summary: what changed, why, and how to verify it by hand.
4. The developer is learning. Explain any concept they may not know yet in two or three sentences, with a link to official documentation.

## Hard rules

1. Financial math lives only in `backend/app/domain/`, which imports only the Python standard library.
2. Never use `float` for money, prices or quantities. Use `Decimal`. Tests assert exact values taken from the worked examples in `docs/architecture.md`.
3. Never let a language model produce or estimate a financial number, in any phase.
4. Every endpoint gets Pydantic schemas, tests, an updated OpenAPI document and a regenerated TypeScript client.
5. No network calls in tests. Use fixtures.
6. Infrastructure changes go through Terraform only.
7. Do not add a dependency, service or AWS resource that is not in `docs/architecture.md` without proposing an ADR first.
8. Update `docs/architecture.md` in the same pull request when behaviour changes.
9. Never commit secrets, `.env` files or real portfolio data.

## Stop and ask before

1. Anything that creates or changes a billable AWS resource.
2. Any security setting: IAM policies, security groups, secrets, CORS, headers.
3. Any financial definition `docs/architecture.md` does not pin down.
4. Deleting data or rewriting migrations that have already run.
