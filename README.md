# Lydara

A web app for tracking investments, analyzing a portfolio, and learning
about finance. It's a personal project, built to learn software engineering
and cloud (AWS) skills.

Named after Lydia, the ancient kingdom that minted the first coins.

## Status

Early development. So far:
- FastAPI backend with a `/health` endpoint and settings for local, demo and test modes
- PostgreSQL database running in Docker, connected to the backend
- React + TypeScript frontend (starter setup)
- Automated tests and CI on every pull request

Features come next, starting with a growth calculator.

## Planned features

**Version 1:**
- Growth calculator (how an investment grows over time)
- Enter your own transactions and track your holdings
- Portfolio analytics (returns, allocation, gains and losses)
- Watchlist with key company info
- Learn finance concepts alongside the numbers
- US stocks only, in USD

**Later:**
- AI that explains the finished numbers in plain language. The code always
  fetches and calculates the data, and the AI never invents or changes numbers.

## Tech stack

- **Backend:** Python 3.13, FastAPI, pydantic-settings, SQLAlchemy
- **Database:** PostgreSQL (Docker Compose)
- **Frontend:** React, TypeScript, Vite
- **Tooling:** uv, pytest, Ruff, Oxlint, GitHub Actions
- **Planned:** Terraform, AWS (EC2, S3, CloudFront)

## Run it locally

You need [uv](https://docs.astral.sh/uv/), [Docker Desktop](https://www.docker.com/products/docker-desktop/)
and [Node.js](https://nodejs.org/) installed.

**1. Set up your environment file** (from the repo root):

```bash
cp .env.example .env
```

Then open `.env` and set your own password in both lines.

**2. Start the database:**

```bash
docker compose up -d
```

**3. Run the backend:**

```bash
cd backend
uv sync
uv run fastapi dev app/main.py
```

The API runs at http://127.0.0.1:8000, and the docs page at http://127.0.0.1:8000/docs.

**4. Run the tests:**

```bash
cd backend
uv run pytest
```

**5. Run the frontend:**

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at http://localhost:5173.
uv sync
uv run fastapi dev app/main.py
```
Then open http://127.0.0.1:8000/health. API docs are at `/docs` when running
in `local`
