# Lydara

A web app for researching investments, analyzing a portfolio, and learning
about finance. It's a personal project, built to learn software engineering
and cloud (AWS) skills.

Named after Lydia, the ancient kingdom that minted the first coins.

## Status

Early development. Right now the project has a FastAPI backend with a
`/health` endpoint, automated tests, and CI. Features come next.

## Planned features

**Phase 1 (no AI, no login):**
- Enter your own transactions manually
- See portfolio analytics (holdings, returns, growth)
- Learn finance concepts alongside the numbers
- US stocks only, in USD

**Later:**
- AI that explains the finished numbers in plain language. The code always
  fetches and calculates the data, and the AI never invents or changes numbers.

## Tech stack

- **Backend:** Python 3.13, FastAPI, pydantic-settings
- **Tooling:** uv, pytest, ruff, GitHub Actions
- **Planned:** PostgreSQL, React + TypeScript, Docker Compose, Terraform, AWS

## Run the backend locally

You need [uv](https://docs.astral.sh/uv/) installed.

```bash
cd backend
uv sync
uv run fastapi dev app/main.py
```

Then open http://127.0.0.1:8000/health. API docs are at `/docs` when running
in `local`
