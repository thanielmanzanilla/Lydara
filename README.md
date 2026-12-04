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
- Daily news summary and top stories for the stocks you follow
- Earnings and IPO calendars
- Market overview: major index prices and a market heatmap
- Market movers: biggest gainers and losers, high-volume and most volatile stocks
- Company financials and earnings reports for stocks you track
- Community trends: what people are talking about on Reddit and X
- Lists of the world's largest companies and employers

## Tech stack

- **Backend:** Python 3.13, FastAPI, pydantic-settings, SQLAlchemy
- **Database:** PostgreSQL (Docker Compose)
- **Frontend:** React, TypeScript, Vite
- **Tooling:** uv, pytest, Ruff, Oxlint, GitHub Actions
- **Planned:** Terraform, AWS (EC2, S3, CloudFront)
The frontend runs at http://localhost:5173.
uv sync
uv run fastapi dev app/main.py
```
Then open http://127.0.0.1:8000/health. API docs are at `/docs` when running
in `local`
