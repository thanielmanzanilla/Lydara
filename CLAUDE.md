# CLAUDE.md

Lydara is a desktop-first web app for researching US stocks and ETFs, tracking a personal portfolio, and learning the math of investing. Every number must be traceable to its source and formula.

The design lives in `docs/architecture.md`. Read it before changing structure.

Status: milestone M1 (growth calculator). The calculator math and its endpoint, `POST /api/v1/tools/growth-projection`, are written and tested. The calculator page at `/calculator` has its inputs, calls the endpoint and shows the results, milestones, a chart and a year-by-year table. The backend also has a health check, the frontend has a home page, and CI runs on every pull request.

## Folders

- `backend/app/`: FastAPI app. `main.py` (app and `/api/v1/health`), `config.py` (settings), `database.py` (database check).
- `backend/app/domain/`: financial math. `growth.py` is the growth calculator math.
- `backend/app/modules/tools/`: the calculator tools. `schemas.py` has the growth calculator's input and output models, and `router.py` has its endpoint.
- `backend/tests/`: pytest tests.
- `backend/scripts/`: helper scripts, such as `check_db.py`.
- `frontend/src/app/`: the root `App` component, which has the routes (which address shows which page) and sets up TanStack Query (which gets data from the backend), and the "Page not found" page.
- `frontend/src/features/<feature>/`: pages and components for one feature. So far: `home/` and `calculator/`.
- `frontend/src/shared/`: components and helpers used by several features, such as `formatMoney.ts`.
- `docs/`: `architecture.md`, `design.md` (UI rules and colors) and `adr/` (decision records).
- `.github/workflows/ci.yml`: the checks that run in CI.
- `compose.yaml`: local containers `db`, `api` and `web`.

Section 15 of `docs/architecture.md` shows the planned layout. Some of its folders, such as `backend/app/db/` and `infra/`, don't exist yet.

## Commands

First-time setup: copy `.env.example` to `.env` in the repo root and set the same password in both variables.

**Everything** (from the repo root)

- Run: `docker compose up --build`. The app is at http://localhost:5173 and the API at http://localhost:8000.
- Run only the database: `docker compose up -d db`
- Stop: `docker compose down`. Never add `-v`: it deletes the database.

**Backend** (from `backend/`)

- Install: `uv sync`
- Run: `uv run fastapi dev` (port 8000, so stop the `api` container first)
- Test: `uv run pytest`
- Lint: `uv run ruff check .`
- Check formatting: `uv run ruff format --check .` (remove `--check` to fix it)
- Check the database connection: `uv run python -m scripts.check_db`

**Frontend** (from `frontend/`)

- Install: `npm ci`
- Run: `npm run dev` (port 5173, so stop the `web` container first)
- Lint: `npm run lint`
- Type-check and build: `npm run build`
- Test: no frontend tests yet

## How to work

1. Work on one milestone at a time, in the order of section 16 of `docs/architecture.md`. Before writing code, propose a short plan (files to add or change, tests to write) and wait for approval.
2. Keep each change small enough to review in one sitting. Open one pull request per logical step.
3. End every change with a summary: what changed, why, and how to verify it by hand.
4. The developer is learning. Explain any concept they may not know yet in two or three sentences, with a link to official documentation.
5. Every new function, class and component gets a docstring that says what it does, its parameters and what it returns.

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
