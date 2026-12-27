# Lydara: Phase 1 Architecture

Nov 9, 2026 · Nathaniel Manzanilla

## 1. About this document

This is the source of truth for Lydara Phase 1: what to build, how the parts fit, and why each major decision was made. When code and this document disagree, change one of them on purpose, never silently.

- **Audience:** you, building and learning, and Claude Code, implementing one milestone at a time (its working rules live in CLAUDE.md at the repo root).
- **Status:** Draft v1. Every decision here is final for Phase 1 unless listed under Open questions in section 17.
- **Reading order:** sections 2 and 3 say *what* to build. Sections 4 to 6 say *how it fits together*. Sections 7 to 11 are the contracts: formulas, tables, endpoints, providers. Sections 12 to 15 cover running it safely. Section 16 is the build order.
- **Changing a decision:** write a short ADR in `docs/adr/` (context, decision, consequences), then update this document in the same pull request.

## 2. Product overview and Phase 1 scope

Lydara is a desktop-first web app for researching US stocks and ETFs, tracking a personal portfolio, and learning the math of investing, with every number traceable to its source and formula. Phase 1 ships four features with no AI, as a modular monolith on AWS for under $20 a month.

**Who uses it:** one person (you). It runs in two modes:

| Mode | Where | Data | Purpose |
|---|---|---|---|
| Local | Your laptop, Docker Compose | Your real transactions, live prices from providers | Daily personal use |
| Demo | AWS, public CloudFront URL | Seeded sample portfolio, fixture prices, reset nightly | Portfolio piece for employers |

Why two modes: free data tiers are licensed for personal use, and Phase 1 has no login. Keeping real data and live prices on your machine avoids both problems without slowing anything down.

**In scope for Phase 1**

| Feature | What it does | Milestone |
|---|---|---|
| Growth calculator | Shows how an investment might grow, with formula, assumptions and an uncertainty band | M1 |
| Portfolio dashboard | Manual buy and sell entries, derived positions, gains, allocation by security and sector | M5 |
| Watchlist | Securities you track without owning, with latest price | M5 |
| Allocation simulator | What-if target weights: before and after weights, and the trades needed | M6 |
| Fundamentals and comparison | Ratios computed from SEC filings for 2 to 4 US stocks, side by side (stretch) | M7 |
| Cloud delivery | Terraform, CI/CD, monitoring, backups on AWS | M0, M2 to M4 |

**Out of scope for Phase 1, and when it comes**

- AI research assistant: Phase 2.
- User accounts and login: Phase 2, and required before any real data goes to the cloud.
- Volatility, drawdowns, correlation, beta: Phase 3 (needs daily price history).
- Dividends and stock splits: later. Phase 1 returns exclude dividends, and the UI says so. After a split, you edit the affected transactions by hand.
- Non-USD currencies and Canadian listings, broker CSV import: later.
- Trade execution and personalized financial advice: never.

**Non-goals:** high traffic, real-time streaming quotes, multiple users.

## 3. Requirements

Each feature has testable acceptance criteria. The worked numbers below become automated tests, so a requirement is met only when its test passes.

### 3.1 Functional requirements

**FR-1 Growth calculator (M1)**

- Inputs: initial amount ($0 to $1,000,000,000,000), monthly contribution ($0 to $1,000,000,000,000), years (1 to 200), assumed annual return (-99% to 1,000%), optional inflation (0% to 1,000%), optional uncertainty spread (0 to 10 percentage points).
- Outputs: a yearly series of monthly contributions so far, total contributions (with the initial amount), gains, nominal balance and inflation-adjusted balance. With a spread above zero, also low and high scenario lines.
- The page shows the formula, every assumption, and a notice that projections are hypothetical and not guaranteed.
- The page shows milestones, found by comparing the yearly series: the first year the balance reaches each of the last four round amounts it gets to ($10k, $25k, $50k, $100k and so on), and the first year gains are more than total contributions. If $1M is reached but isn't one of the four, it replaces the smallest.
- The page doesn't list the limits. It shows a short message when a value is past one. Above a 15% annual return, it notes that this is higher than the long-run average for US stocks, about 10% a year. The note doesn't block anything.
- Acceptance: $10,000 initial, $0 monthly, 7% for 10 years gives **$19,671.51**. $0 initial, $100 monthly, 0% for 10 years gives **$12,000.00** with $0.00 gains.

**FR-2 Transactions and portfolio (M5)**

- Create, edit and delete buy and sell transactions: ticker, date, quantity above 0, price above 0, fee of 0 or more, optional notes.
- Reject any change that would make a holding negative on any date (an oversell), including edits to past transactions.
- Derive positions: quantity, average cost, cost basis, market value, unrealized gain in dollars and percent, realized gain, weight.
- Show allocation by security and by sector. ETFs count as sector "Diversified (ETF)".
- Every value shows its price source and as-of time, and stale prices carry a visible badge.
- Acceptance: buy 10 at $100, buy 10 at $120, sell 5 at $130 with a $1 fee. Result: 15 shares, average cost **$110.00**, realized gain **$99.00**. At a price of $140, unrealized gain is **$450.00 (27.27%)**.

**FR-3 Watchlist (M5)**

- Search securities by ticker or name, add and remove them, see the latest price with source and as-of time.

**FR-4 Allocation simulator (M6)**

- Start from current positions. Set a target weight per position, optionally adding a watchlist security at 0%. Targets must sum to 100%.
- Output before and after weights by security and by sector, plus the dollar amount and shares to buy or sell for each.
- Nothing is saved and no trade is placed. Assumptions shown: no fees, no taxes, fractional shares allowed.
- Acceptance: positions worth $6,000 and $4,000 with a 50/50 target give **sell $1,000** of the first and **buy $1,000** of the second.

**FR-5 Fundamentals and comparison (M7, stretch)**

- For 2 to 4 US stocks, show revenue (trailing twelve months), revenue growth, gross, operating and net margin, P/E, P/S, debt to equity and free cash flow.
- Each metric shows its formula, inputs, filing reference, period and as-of date.
- A metric missing an input says "not available" with the reason. It is never estimated. ETFs get a message that filings data does not apply.
- Acceptance: values for 5 sample companies match numbers checked by hand against their filings.

**FR-6 Demo mode (M3)**

- The AWS deployment shows a "sample data" banner, never calls live data providers, and resets to the seeded portfolio every night.

### 3.2 Non-functional requirements

| ID | Area | Requirement |
|---|---|---|
| NFR-1 | Accuracy | Money uses exact decimals end to end. Rounding happens only when serializing a response: money 2 decimal places, prices 4, quantities 8, half-even rounding. |
| NFR-2 | Transparency | Every response carrying financial numbers includes source, as-of time and method. |
| NFR-3 | Performance | Portfolio summary under 300 ms at the 95th percentile with warm caches, up to 50 positions, on the demo server. Calculator under 100 ms. |
| NFR-4 | Cost | All AWS spend at or below $20 a month, with alerts at $10, $15 and $20. |
| NFR-5 | Recovery | Single server, best effort. Restore from backup within 1 hour, losing at most 24 hours of data. |
| NFR-6 | Maintainability | CI must pass to merge. Domain code at least 90% test coverage, the rest at least 75%. Python and TypeScript type-checked in strict mode. |
| NFR-7 | Usability | Desktop-first at 1280 px wide and usable down to 768 px. Every chart has a "show data" table. Keyboard navigation works. |
| NFR-8 | Honesty | Disclaimers on every page and every projection. No buy or sell recommendations in any wording. |
| NFR-9 | Security | As specified in section 12. |

## 4. Key architecture decisions

Nineteen decisions shape Phase 1. The pattern behind most of them: pick the simplest option that keeps a clean upgrade path, and write down what it costs you. Each row becomes an ADR file in `docs/adr/`.

| # | Decision | Why | Rejected alternative |
|---|---|---|---|
| 1 | One FastAPI app split into feature modules (modular monolith) | One deploy, one database, easy refactoring. Module boundaries give most of the benefit of services without the operations cost. | Microservices: network calls and deploy overhead with no scale need |
| 2 | Layers: API, services, domain, with providers and repositories behind interfaces | Each layer has one job, so you can test and change it alone | Logic inside route handlers |
| 3 | Domain layer is pure Python with no I/O | Deterministic and fast to test. Phase 2 AI tools will call the same functions instead of doing math. | Calculations mixed with database calls |
| 4 | Exact decimals for money (`Decimal` in Python, `NUMERIC` in Postgres, strings in JSON) | Floats cannot represent 0.1 exactly, so sums drift by cents | Floats |
| 5 | Positions are derived from transactions, never stored | One source of truth, and history and realized gains come for free | A holdings table that can drift out of sync |
| 6 | Average cost basis | Simplest correct method, and the one Canadian tax rules use | First-in-first-out or tax lots (later) |
| 7 | Provenance travels with every number | Delivers the transparency goal, and lets Phase 2 AI cite sources | Bare numbers |
| 8 | Cache-first market data, serve stale on provider failure | Free tiers are rate-limited and providers go down | A provider call on every request |
| 9 | Compute ratios from raw SEC filings | Formulas you can show and test, independent of any vendor | Provider-computed ratios |
| 10 | US listings and USD only, but currency stored on every row | Keeps scope small without a painful migration later | Multi-currency now |
| 11 | Single user, but `user_id` on every owned row | Adding login later needs no schema rewrite | No user concept |
| 12 | Demo mode on AWS, live data only in local mode | Respects data licences and avoids building auth now | Public live data |
| 13 | EC2 with Docker Compose, Postgres in a container | About $12 to $18 a month fits the budget | ECS, load balancer and RDS at about $45 to $50 a month (built later as a lab) |
| 14 | CloudFront serves the frontend and the API on one domain | Free HTTPS without buying a domain, and no CORS setup | API on its own hostname |
| 15 | Public subnet, no NAT gateway | A NAT gateway costs about $33 a month on its own | Private subnet with NAT |
| 16 | Terraform for all infrastructure | Industry standard, and rebuilds a fresh account in minutes | Console clicks, or AWS CDK |
| 17 | GitHub Actions deploys through OIDC | No long-lived AWS keys stored anywhere | Access keys in GitHub secrets |
| 18 | REST with an OpenAPI contract and generated TypeScript types | Both sides typed from one source | GraphQL: more to learn, little gain here |
| 19 | No background worker in Phase 1 | Refresh on demand through the cache; nightly jobs use simple timers on the server | Celery and Redis: two more moving parts |

**Senior note:** decisions 3, 4, 5 and 7 are the expensive ones to change later. The AWS choices (13 to 15) are cheap to change because Terraform and Docker make the app portable.

## 5. Technology stack

Python and FastAPI on the backend, React and TypeScript on the frontend, PostgreSQL for storage, Terraform on AWS. Use the latest stable version of each at M0 and pin exact versions in lockfiles.

| Layer | Choice | Why this one | Considered instead |
|---|---|---|---|
| Backend language | Python 3.12+ | Your strongest language, and the best ecosystem for finance math | Node.js |
| Web framework | FastAPI with Pydantic v2 | Validation and OpenAPI docs generated from type hints | Django: more built in than needed; Flask: no built-in validation |
| Database access | SQLAlchemy 2.1, synchronous, with psycopg 3 | Synchronous code is easier to read and debug. FastAPI runs it in a thread pool, which is plenty at this scale. | Async SQLAlchemy: more complexity for no gain here |
| Migrations | Alembic | The standard partner for SQLAlchemy | Hand-written SQL scripts |
| HTTP client | httpx with timeouts | Clean API, easy to mock in tests | requests |
| Python tooling | uv for packages, ruff for lint and format, mypy for types | Fast, one lockfile, few tools | pip and poetry; black and flake8 |
| Backend tests | pytest, Hypothesis, pytest-cov | Hypothesis finds edge cases in the math | unittest |
| Frontend | React, TypeScript in strict mode, Vite | Most valuable frontend skill for your résumé | Vue, Svelte |
| Routing and data | React Router, TanStack Query | Query handles caching, loading and error states for server data | Redux: too much ceremony |
| Forms | React Hook Form with Zod | Typed validation that mirrors the backend rules | Hand-rolled form state |
| Charts | Recharts | Simple React charts, enough for lines, bars and donuts | D3: powerful but slow to learn; Chart.js |
| Styling | Tailwind CSS | Consistent spacing and colours without writing CSS files | CSS modules; a component kit like MUI |
| API client | openapi-typescript and openapi-fetch | Types generated from the backend contract, so drift fails the build | Hand-written fetch calls |
| Frontend lint | Oxlint | Much faster than ESLint | ESLint: more rules and plugins, but slower |
| Frontend tests | Vitest, Testing Library | Fast and Vite-native | Jest |
| Database | PostgreSQL 17 | Strong types, exact `NUMERIC`, reliable constraints | SQLite: weaker types; MySQL |
| Server process | Uvicorn, 2 workers | Enough for one user, fits 1 GB of memory | Gunicorn plus Uvicorn workers |
| Containers | Docker, Docker Compose | Same setup on your laptop and on AWS | Running directly on the server |
| Infrastructure as code | Terraform | Most widely used, and the plan step shows what will change | AWS CDK, CloudFormation |
| CI/CD | GitHub Actions | Free for public repos, OIDC to AWS | Jenkins, CodePipeline |
| Cloud | AWS: CloudFront, S3, EC2 (ARM), ECR, SSM, CloudWatch, Budgets, IAM | Core services employers expect, all within budget | ECS, RDS, ALB (later lab) |

**Why boring choices:** every tool here has years of documentation and answers online. When you are stuck at midnight, that matters more than features.

## 6. System architecture

A request always flows down the layers: the API layer validates it, a service orchestrates it, the domain does the math, and providers and repositories fetch and store data. Nothing in a lower layer imports from a higher one.

*Requests flow down the layers; only the domain does math.*

```mermaid
flowchart TD
    SPA["React single-page app<br/>Pages call the generated API client"]
    API["API layer<br/>Routes, request validation, error format"]
    subgraph Services["Services: one module per feature"]
        platform["platform<br/>M0"]
        tools["tools<br/>M1, M6"]
        securities["securities<br/>M5"]
        market_data["market_data<br/>M5"]
        portfolio["portfolio<br/>M5"]
        watchlist["watchlist<br/>M5"]
        research["research<br/>M7"]
    end
    Providers["Providers<br/>Finnhub, SEC EDGAR, fixtures"]
    Domain["Domain<br/>Pure math, no I/O"]
    Repos["Repositories<br/>SQLAlchemy, one per module"]
    Ext["Market data APIs<br/>Rate-limited, cached"]
    PG["PostgreSQL<br/>Transactions and caches"]

    SPA --> API --> Services
    Services --> Providers --> Ext
    Services --> Domain
    Services --> Repos --> PG
```

Services are the only callers of the domain, providers and repositories. The frontend never talks to a data provider directly.

### 6.1 Layers and the dependency rule

| Layer | Job | May import | Never does |
|---|---|---|---|
| API (`api/v1`) | Routes, request and response schemas, status codes | Services | Business logic or SQL |
| Services (`modules/*/service.py`) | One use case each: load data, call the domain, assemble the response | Domain, repository and provider interfaces | Math that belongs in the domain |
| Domain (`domain/`) | Pure functions: money, positions, growth, allocation, fundamentals | Python standard library only | Network, database, clock or environment access |
| Repositories (`modules/*/repository.py`) | Read and write the database | Database models | Decisions about business rules |
| Providers (`modules/market_data/providers/`) | Talk to Finnhub, SEC EDGAR, or fixtures | httpx, parsing helpers | Caching or business rules |

**Why the domain gets no clock:** a function that reads "now" gives different answers on different days, which makes tests flaky. Services pass the current time in as an argument.

The rule is enforced in CI with import-linter, so a violation fails the build instead of relying on memory.

### 6.2 Modules

| Module | Owns | Milestone |
|---|---|---|
| `platform` | Health check, config, logging, error format, rate limiting, origin check | M0 |
| `tools` | Growth projection and allocation simulator (stateless) | M1, M6 |
| `securities` | Security records, search, profile and sector | M5 |
| `market_data` | Provider adapters, price cache, freshness rules | M5 |
| `portfolio` | Transactions, derived positions, portfolio summary | M5 |
| `watchlist` | Watchlist items | M5 |
| `research` | Filing facts, computed fundamentals, comparison | M7 |

Modules talk to each other only through their service functions, never by reading each other's tables. That keeps a later split into separate services possible.

### 6.3 Request walkthrough: portfolio summary

1. `GET /api/v1/portfolio/summary` reaches the portfolio router, which checks the request and calls the portfolio service.
2. The service loads all transactions for the user from the repository.
3. It asks the market data service for a quote for each held security.
4. The market data service returns cached quotes that are still fresh, fetches stale ones from the provider within the rate limit, saves them, and marks any it could not refresh as stale.
5. The service passes transactions and quotes to the domain, which returns positions, totals and allocation.
6. The router returns the result with a `meta` block listing sources, as-of times and any stale flags.

### 6.4 Runtime modes

| Setting | Local | Demo (AWS) | CI |
|---|---|---|---|
| `APP_MODE` | `local` | `demo` | `test` |
| Price provider | Finnhub | Fixtures | Fixtures |
| Fundamentals provider | SEC EDGAR | Fixtures | Fixtures |
| Data | Your real transactions | Seeded sample, reset nightly | Created per test |
| API docs page | On | Off | Off |

## 7. Domain model and calculations

Every financial number in Lydara comes from one of the formulas below, implemented once in `domain/` and tested against the worked examples in section 3. If a formula changes, this section changes first.

### 7.1 Growth projection

The user enters an annual return r. It is converted to an equivalent monthly rate, so that with no contributions the balance grows exactly r per year:

```math
i = (1 + r)^{1/12} - 1
```

Why not r divided by 12: 7% / 12 compounded monthly actually yields 7.23% a year, which would quietly overstate what the user typed.

With initial amount P, monthly contribution C added at the end of each month, after n months:

```math
B_n = P(1+i)^n + C \, \frac{(1+i)^n - 1}{i} \qquad (B_n = P + Cn \text{ when } i = 0)
```

Contributions are K = P + C × n, and gains are B − K. With inflation π, the balance in today's dollars is:

```math
B_n^{\text{real}} = \frac{B_n}{(1 + \pi)^{n/12}}
```

The uncertainty band reruns the projection at r − s and r + s for spread s. This is a teaching device, not a probability range, and the page says so. Implementation steps month by month in `Decimal` to build the yearly series, and tests check the result against the closed form above.

### 7.2 Positions (average cost)

Transactions are replayed per security in order of `executed_on`, then `created_at`. State per security: quantity Q, cost basis K, realized gain R, all starting at 0.

- **Buy** q shares at price p with fee f: Q becomes Q + q, and K becomes K + q × p + f. Fees on buys are part of the cost.
- **Sell** q shares (q may not exceed Q) at price p with fee f: let A = K / Q. Then R grows by q × p − f − q × A, K shrinks by q × A, and Q becomes Q − q. Selling never changes the average cost.
- When Q reaches 0, K is reset to exactly 0.

Valuation at the latest price: market value MV = Q × price, unrealized gain U = MV − K, unrealized percent = U / K.

### 7.3 Allocation and the simulator

The weight of position j is its market value over the total:

```math
w_j = \frac{MV_j}{\sum_k MV_k}
```

Sector weights add up the weights of positions in each sector. For target weights w\*, with total T (the sum of market values):

```math
\Delta_j = w_j^{*} \, T - MV_j \qquad \text{shares}_j = \Delta_j / \text{price}_j
```

A positive Δ means buy and a negative one means sell, and all the Δ values sum to zero. Cash, fees and taxes are not modelled in Phase 1.

### 7.4 Fundamentals (M7)

Flow figures such as revenue use the trailing twelve months (TTM): the latest fiscal year, plus the current year-to-date, minus the prior year's same year-to-date period. Balance sheet figures use the latest reported value.

| Metric | Formula | Filing concepts used (first one found wins) |
|---|---|---|
| Revenue (TTM) | TTM sum | `RevenueFromContractWithCustomerExcludingAssessedTax`, `Revenues`, `SalesRevenueNet` |
| Revenue growth | Revenue TTM / Revenue TTM a year earlier − 1 | Same as revenue |
| Gross margin | Gross profit / revenue | `GrossProfit`, else revenue minus `CostOfRevenue` |
| Operating margin | Operating income / revenue | `OperatingIncomeLoss` |
| Net margin | Net income / revenue | `NetIncomeLoss` |
| P/E | Price / diluted EPS (TTM) | `EarningsPerShareDiluted` |
| P/S | Price × shares outstanding / revenue TTM | `dei:EntityCommonStockSharesOutstanding` |
| Debt to equity | Total debt / shareholders' equity | `LongTermDebt`, else `LongTermDebtNoncurrent` plus `LongTermDebtCurrent`; `StockholdersEquity` |
| Free cash flow (TTM) | Operating cash flow − capital expenditure | `NetCashProvidedByUsedInOperatingActivities`, `PaymentsToAcquirePropertyPlantAndEquipment` |

Rules: a missing input makes the metric "not available", never zero. A P/E with negative earnings shows "not meaningful" instead of a negative number. The concept list lives in one mapping file so it can grow as you meet companies that report differently.

### 7.5 Provenance

Every computed value can be traced back. The domain returns a small record alongside each result, and the API exposes it:

```json
{
  "value": "31.42",
  "unit": "ratio",
  "method": "pe_ratio_ttm_v1",
  "as_of": "2026-11-09T21:00:00Z",
  "sources": [
    {"name": "finnhub", "field": "price", "as_of": "2026-11-09T21:00:00Z"},
    {"name": "sec_edgar", "field": "EarningsPerShareDiluted", "accession_no": "0000000000-26-000000", "period_end": "2026-09-30"}
  ]
}
```

The `method` names a formula version, so if a formula ever changes, old and new results can be told apart.

## 8. Database design

Six tables in PostgreSQL 17. Transactions are the only record of what you own. Prices and filing facts are a cache with their source attached, so any of them can be deleted and fetched again.

```mermaid
erDiagram
  USERS ||--o{ TRANSACTIONS : records
  USERS ||--o{ WATCHLIST_ITEMS : keeps
  SECURITIES ||--o{ TRANSACTIONS : "traded in"
  SECURITIES ||--o{ WATCHLIST_ITEMS : "watched in"
  SECURITIES ||--o{ PRICE_SNAPSHOTS : "priced by"
  SECURITIES ||--o{ FUNDAMENTAL_FACTS : "reported in"
```

**Conventions for every table:** UUID primary keys generated by the app, `created_at` and `updated_at` as `timestamptz` in UTC, money and quantities as `NUMERIC`, and constraints in the database as well as in code. The database is the last line of defence against bad data.

### 8.1 Tables

**users** (one seeded row in Phase 1)

| Column | Type | Rules |
|---|---|---|
| id | uuid | Primary key |
| display_name | text | Not null |

**securities**

| Column | Type | Rules |
|---|---|---|
| id | uuid | Primary key |
| ticker | text | Not null, unique, uppercase |
| name | text | Not null |
| asset_type | text | `stock` or `etf` |
| exchange | text | Not null |
| currency | char(3) | `USD` in Phase 1 (check constraint) |
| sector, industry | text | Nullable. ETFs use sector `Diversified (ETF)` |
| cik | text | Nullable, 10 digits zero-padded, for SEC filings |
| profile_source, profile_fetched_at | text, timestamptz | Where the name and sector came from |

**transactions**

| Column | Type | Rules |
|---|---|---|
| id | uuid | Primary key |
| user_id | uuid | Foreign key to users, not null |
| security_id | uuid | Foreign key to securities, not null, delete restricted |
| type | text | `buy` or `sell` |
| quantity | numeric(20,8) | Greater than 0 |
| price | numeric(18,6) | Greater than 0 |
| fee | numeric(18,2) | 0 or more, default 0 |
| currency | char(3) | `USD` |
| executed_on | date | Not in the future |
| notes | text | Nullable, at most 500 characters |

The oversell rule (no negative holding on any date) is checked in the service, because it spans many rows. The database checks the single-row rules.

**watchlist_items**

| Column | Type | Rules |
|---|---|---|
| user_id, security_id | uuid | Composite primary key, both foreign keys |
| added_at | timestamptz | Not null |

**price_snapshots** (append-only cache)

| Column | Type | Rules |
|---|---|---|
| id | uuid | Primary key |
| security_id | uuid | Foreign key, not null |
| price | numeric(18,6) | Greater than 0 |
| previous_close | numeric(18,6) | Nullable |
| currency | char(3) | `USD` |
| as_of | timestamptz | When the provider says the price was set |
| fetched_at | timestamptz | When Lydara fetched it |
| source | text | `finnhub` or `fixture` |

Unique on (security_id, source, as_of), so a repeated fetch of the same quote is ignored.

**fundamental_facts** (M7, cache of SEC filing values)

| Column | Type | Rules |
|---|---|---|
| id | uuid | Primary key |
| security_id | uuid | Foreign key, not null |
| taxonomy, concept | text | For example `us-gaap`, `Revenues` |
| unit | text | For example `USD`, `USD/shares`, `shares` |
| value | numeric(24,6) | Not null |
| period_start | date | Null for balance sheet values |
| period_end | date | Not null |
| fiscal_year, fiscal_period | int, text | For example 2026, `Q3` or `FY` |
| form, accession_no, filed_on | text, text, date | The filing this value came from |
| fetched_at | timestamptz | Not null |

Unique on (security_id, taxonomy, concept, unit, period_start, period_end, accession_no).

### 8.2 Indexes

- `transactions (user_id, security_id, executed_on)`: replaying one user's history per security.
- `price_snapshots (security_id, fetched_at desc)`: finding the latest quote.
- `fundamental_facts (security_id, concept, period_end)`: building TTM figures.

Primary keys and unique constraints already create the other indexes you need. Add more only when a slow query proves it.

### 8.3 Migrations and seed data

- Alembic owns the schema. Every change is a migration file reviewed in its pull request, and CI checks that migrations run from an empty database.
- Deploys run `alembic upgrade head` before the new app version starts.
- Migrations must be backward compatible with the running version for one deploy: add a column first, use it in the next release, drop old ones last.
- Seeds: `seeds/demo.json` holds the demo user, about 8 securities (a mix of stocks and ETFs), about 15 transactions and fixture prices. The nightly demo reset truncates the user tables and reloads this file.

## 9. REST API specification

Seventeen JSON endpoints under `/api/v1`, described by an OpenAPI document that FastAPI generates. The frontend's TypeScript types are generated from that document, so the contract has one source.

### 9.1 Conventions

- **Format:** JSON with `snake_case` fields. Decimal numbers travel as strings (`"1234.56"`) so no precision is lost in JavaScript.
- **Time:** dates as `YYYY-MM-DD`; timestamps in UTC as ISO 8601 with `Z`.
- **Versioning:** the `/v1` prefix. A breaking change means `/v2`, which Phase 1 should never need.
- **Meta block:** every response with financial numbers carries `meta`: `mode` (`local` or `demo`), `generated_at`, `sources` and a `stale` flag.
- **Pagination:** list endpoints take `limit` (default 50, max 200) and an opaque `cursor`, and return `next_cursor`.
- **Errors:** RFC 9457 problem details (shown below).
- **Status codes:** 200 OK, 201 created (with a `Location` header), 204 deleted, 404 unknown resource, 409 rule conflict such as an oversell, 422 invalid input, 429 rate limited, 503 provider down with nothing cached.
- **Docs page:** `/api/v1/docs` only when `APP_MODE=local`.

### 9.2 Endpoints

| Method | Path | Purpose | Milestone |
|---|---|---|---|
| GET | `/health` | Liveness: app up and database reachable | M0 |
| POST | `/tools/growth-projection` | Run the growth calculator | M1 |
| GET | `/securities/search?q=` | Find securities by ticker or name | M5 |
| GET | `/securities/{ticker}` | Security profile and sector (fetched and stored on first request) | M5 |
| GET | `/securities/{ticker}/quote` | Latest price with source and as-of time | M5 |
| GET | `/transactions` | List, filterable by `ticker` | M5 |
| POST | `/transactions` | Record a buy or sell | M5 |
| GET | `/transactions/{id}` | One transaction | M5 |
| PATCH | `/transactions/{id}` | Edit (rejected with 409 if it causes an oversell) | M5 |
| DELETE | `/transactions/{id}` | Delete (rejected with 409 if it causes an oversell) | M5 |
| GET | `/portfolio/positions` | Derived positions | M5 |
| GET | `/portfolio/summary` | Totals, gains, allocation by security and sector | M5 |
| GET | `/watchlist` | Watchlist with latest prices | M5 |
| PUT | `/watchlist/{ticker}` | Add (safe to repeat) | M5 |
| DELETE | `/watchlist/{ticker}` | Remove | M5 |
| POST | `/tools/allocation-simulation` | Run the simulator on current positions | M6 |
| GET | `/research/compare?tickers=NVDA,AMD` | Fundamentals for 2 to 4 tickers side by side | M7 |

Why `PUT` for watchlist adds: adding a ticker that is already there should just succeed. `PUT` signals that repeating the call is safe.

Why the calculator is `POST`: it takes a structured body and changes nothing. That is acceptable REST, and it keeps long inputs out of the URL.

### 9.3 Examples

`POST /api/v1/tools/growth-projection`

```json
{
  "initial_amount": "10000.00",
  "monthly_contribution": "200.00",
  "years": 20,
  "annual_return": "0.07",
  "inflation": "0.02",
  "spread": "0.03"
}
```

Response (one year shown; the real response has one row per year):

```json
{
  "assumptions": {"monthly_rate": "0.005654", "contribution_timing": "end_of_month", "method": "growth_projection_v1"},
  "years": [
    {"year": 1, "added": "2400.00", "contributions": "12400.00", "balance": "13176.06", "gains": "776.06", "real_balance": "12917.71", "low_balance": "12843.69", "high_balance": "13508.11"}
  ],
  "disclaimer": "Hypothetical projection. Returns are not guaranteed.",
  "meta": {"mode": "demo", "generated_at": "2026-11-09T21:00:00Z", "sources": [], "stale": false}
}
```

Those year-1 numbers are exact for the inputs shown, so they double as a test case.

Error example (an oversell):

```json
{
  "type": "https://lydara.dev/problems/oversell",
  "title": "Sell exceeds holding",
  "status": 409,
  "detail": "Selling 20 AMD on 2026-03-02 would leave -5 shares.",
  "errors": [{"field": "quantity", "message": "At most 15 shares held on that date."}]
}
```

## 10. Frontend architecture

A React single-page app organized by feature, where the backend is the only place financial math happens. The frontend fetches, displays, and explains.

### 10.1 Pages

| Route | Page | Milestone |
|---|---|---|
| `/` | Home: portfolio snapshot (or calculator link before M5) | M0 |
| `/calculator` | Growth calculator with sliders, chart, formula panel | M1 |
| `/portfolio` | Summary, positions table, allocation charts | M5 |
| `/portfolio/transactions` | Transaction list, add and edit forms | M5 |
| `/watchlist` | Watchlist with search | M5 |
| `/simulator` | Target weights editor, before and after charts | M6 |
| `/research/compare` | Fundamentals comparison | M7 |
| `/about` | Methodology, data sources, disclaimers | M1 |

### 10.2 Structure

- `src/app/`: router, query client, layout, error boundary.
- `src/features/<feature>/`: that feature's pages, components, hooks and API calls. Features do not import from each other.
- `src/shared/`: UI building blocks, chart wrappers, number and date formatters, the generated API client.

### 10.3 Rules

- **Server data lives in TanStack Query only.** No copying API data into other state. Local UI state (an open dialog, a slider value) uses React state.
- **No financial math in the browser.** The simulator and calculator send inputs to the API while the user drags a slider: the newest values at most every 50 ms, and always the final ones. This makes the results move with the slider, so people see right away what each input does. Waiting 300 ms for the slider to stop hid that. The page sends one request at a time and lets it finish. If the values changed meanwhile, it sends only the newest ones next and skips the rest. This keeps the load on the server small, keeps the results moving when the server is slow, and means an older answer never replaces a newer one. If a request fails, the page tries the newest values once more, and shows an error only if that fails too. The frontend only formats numbers.
- **Decimals arrive as strings.** Format them for display directly; convert to `Number` only to feed a chart, never to compute.
- **Every number shows where it came from.** A shared `SourceTag` component renders "Finnhub · as of Nov 9, 4:00 PM ET" and a stale badge when `meta.stale` is true.
- **Every chart has a "Show data" toggle** that swaps it for a plain table, for accessibility and for checking.
- **Forms validate twice.** Zod schemas give instant feedback; the backend stays the authority, and its 422 and 409 errors map onto form fields.
- **Demo mode shows a banner** on every page: "Sample data. Prices are fixtures, not live."
- **The generated API client is regenerated in CI**, and the build fails if it differs from the committed copy.

## 11. Market data integration

Finnhub supplies prices and company profiles, SEC EDGAR supplies filing data, and a fixture provider replaces both in demo mode and in tests. Every provider sits behind an interface, so swapping one never touches the math.

### 11.1 Providers

| Role | Provider | Free limit | Licence note | Milestone |
|---|---|---|---|---|
| Quotes, symbol search, profile and sector | [Finnhub](https://finnhub.io/) | About 60 calls a minute | Personal, non-commercial use | M5 |
| Filing facts (fundamentals) | [SEC EDGAR](https://www.sec.gov/edgar) | 10 requests a second, no key, User-Agent with name and email required | Public data | M7 |
| Everything, offline | Fixtures (JSON files in the repo) | None | Yours | M1 onward |
| Daily price history | [Tiingo](https://www.tiingo.com/) | 50 an hour, 1,000 a day, 500 symbols a month | Personal use, no redistribution | Phase 3 |

Limits were checked in November 2026 and change often. Recheck them at M5 and M7.

### 11.2 Interfaces

Each interface is a small Python `Protocol` that returns plain domain objects, never a provider's raw JSON:

- `QuoteProvider.get_quote(ticker)` returns price, previous close, as-of time and source.
- `ProfileProvider.get_profile(ticker)` returns name, exchange, asset type, sector, industry.
- `SymbolSearch.search(query)` returns up to 10 matches.
- `FundamentalsProvider.get_company_facts(cik)` returns a list of filing facts.

Which implementation runs is decided once, at startup, from `APP_MODE`. That is the only `if demo` switch in the codebase.

### 11.3 Caching and freshness

| Data | Fresh for | Where cached |
|---|---|---|
| Quote | 15 minutes during US market hours (9:30 to 16:00 ET, weekdays); otherwise until the next open | `price_snapshots` |
| Profile and sector | 30 days | `securities` |
| Symbol search results | 1 day | In memory |
| Filing facts | 24 hours | `fundamental_facts` |

Market hours ignore holidays in Phase 1. The cost is a few extra refreshes on holidays, which is cheaper than adding a calendar library now.

**When a provider fails:** if a cached value exists, return it with `stale: true` and its real as-of time. If nothing is cached, return 503 with a clear message. Never invent or carry forward a price silently.

### 11.4 Rate limits, timeouts, validation

- A token bucket per provider keeps Lydara under its own ceiling: 50 a minute for Finnhub and 5 a second for SEC, below the published limits.
- Every call has a 5 second timeout and one retry with backoff on 429 and 5xx responses.
- Responses are validated before use: price above 0, ticker matches the request, as-of time not in the future, required fields present. A rejected response is logged and treated as a failure.
- Recorded real responses are saved as fixtures so parsing is tested without the network.

### 11.5 Licensing rules

- Demo mode never calls a live provider. The public site only shows fixture data, labelled as sample data.
- API keys and the SEC contact email live in `.env` locally and in SSM Parameter Store on AWS, never in the repo.
- Before anything goes public with live data, reread each provider's terms. This is not legal advice, and a paid licence may be needed.

## 12. Security and privacy

The best protection is data you never have: Lydara stores tickers, quantities and prices, nothing that identifies you or your accounts, and the public demo holds only fake data.

### 12.1 What is and is not stored

- **Stored:** transactions (ticker, quantity, price, fee, date, notes) and the watchlist.
- **Never stored:** brokerage logins, account numbers, SIN, addresses, bank details. The UI never asks for them, and notes are capped at 500 characters to discourage pasting statements.
- **Real data lives only in local mode** until Phase 2 adds login and the gap in 12.4 is closed.

### 12.2 AWS account and access

- Root user: MFA on, no access keys, used only for billing tasks.
- Daily work: an IAM Identity Center or IAM admin user with MFA.
- GitHub Actions: an OIDC role that only the `main` branch of your repo can assume, allowed only to push to the ECR repository, sync the frontend bucket, invalidate CloudFront and send the deploy command.
- EC2 instance role: pull from ECR, read its SSM parameters, write CloudWatch logs, write to the backup bucket. Nothing else.
- Secrets (Finnhub key, origin header value, database password) in SSM Parameter Store as `SecureString`.

### 12.3 Network and application controls

- The EC2 security group allows port 80 only from CloudFront's managed origin-facing prefix list. Port 22 is closed; you connect with SSM Session Manager.
- CloudFront adds a secret `X-Origin-Verify` header. Middleware rejects any API request without it, so the server cannot be used directly even if someone finds its address.
- In development, Postgres is open to `127.0.0.1` only, so nothing outside your laptop can reach it. On AWS, it listens only on the internal Docker network, never on a host port.
- IMDSv2 required on the instance; EBS volume and S3 buckets encrypted; all S3 public access blocked; the frontend bucket reachable only through CloudFront (Origin Access Control).
- CloudFront redirects HTTP to HTTPS and adds security headers: HSTS, a content security policy, `X-Content-Type-Options`, frame denial.
- Pydantic validates every input. A per-IP rate limit (60 requests a minute) protects the demo.
- Containers run as a non-root user. Dependabot opens dependency updates; secret scanning stays on in GitHub.

### 12.4 Known gap, accepted for Phase 1

The hop from CloudFront to EC2 is plain HTTP, because without a domain there is no certificate for the origin. That is acceptable only because demo data is fake. Before any real data reaches AWS, add a domain and TLS at the origin (or a load balancer), and add login.

## 13. AWS infrastructure and deployment

The demo runs on one small ARM EC2 instance behind CloudFront in us-east-1, for about $12 to $13 a month. Everything is created by Terraform and deployed by GitHub Actions; nothing is clicked together in the console except the one-time bootstrap.

*One CloudFront domain serves the app and the API.*

```mermaid
flowchart TD
    Browser["Browser"]
    CF["CloudFront<br/>HTTPS on its default domain"]
    S3F["S3 frontend bucket<br/>React build, private (OAC)"]
    subgraph VPC["VPC public subnet"]
        subgraph EC2["EC2 t4g.micro: Docker Compose, Elastic IP"]
            FastAPI["FastAPI"]
            Postgres["Postgres"]
        end
    end
    ECR["ECR<br/>Image registry"]
    SSM["SSM<br/>Secrets and deploys"]
    CW["CloudWatch<br/>Logs and alarms"]
    S3B["S3 backups<br/>Nightly pg_dump"]
    GHA["GitHub Actions<br/>Test, build, deploy via OIDC"]

    Browser --> CF
    CF -- "/*" --> S3F
    CF -- "/api/*" --> EC2
    EC2 --> ECR
    EC2 --> SSM
    EC2 --> CW
    EC2 --> S3B
    GHA --> ECR
    GHA --> SSM
```

Browsers only ever reach CloudFront, and the instance accepts traffic from CloudFront alone. The instance uses the four services in the bottom row through its IAM role, and GitHub Actions deploys through ECR and SSM with no SSH and no stored keys.

### 13.1 Components and cost

| Component | Configuration | Approx. monthly cost |
|---|---|---|
| EC2 | t4g.micro (2 vCPU, 1 GiB), Amazon Linux 2023 ARM, 1 GiB swap file | $6.13 |
| Public IPv4 | One Elastic IP, so CloudFront's origin address never changes | $3.65 |
| EBS | 20 GB gp3, encrypted | about $1.60 |
| CloudFront | Price class 100, two origins | $0 within the always-free 1 TB and 10 million requests |
| S3 | Frontend bucket, backup bucket (14-day expiry), Terraform state | under $0.50 |
| ECR | One repository, keep the last 10 images | under $0.20 |
| CloudWatch | One log group with 14-day retention, a few alarms | under $1 |
| SSM, IAM, Budgets, SNS email | Standard parameters, roles, one budget, alarm emails | $0 |
| **Total** | | **about $12 to $13** |

If 1 GiB of memory proves tight, resize to t4g.small (2 GiB) for about $18 total: a one-line Terraform change. Write it down as an ADR when it happens.

**Account plan and credits:** the account is on the Paid plan, with about $99 of credits that expire on April 30, 2027. Credits pay the bill until then. After that, or once they run out, the $20 ceiling is real money and AWS keeps billing with no hard stop, so the budget alerts are the main safety net.

### 13.2 Networking

- A dedicated VPC (`10.20.0.0/16`) with one public subnet in one Availability Zone, an internet gateway, and no NAT gateway.
- No private subnet in Phase 1, because the database lives on the instance. The managed lab (M8) adds private subnets for RDS.
- One Availability Zone means no redundancy. That matches NFR-5 (best effort, restore from backup).

### 13.3 CloudFront routing

- Default behaviour `/*` serves the React build from the private S3 bucket through Origin Access Control, with long caching on hashed asset files and no caching on `index.html`.
- Behaviour `/api/*` forwards to the EC2 origin on port 80 with caching disabled, passing query strings and the secret origin header.
- A small CloudFront Function on the default behaviour rewrites unknown paths such as `/portfolio` to `/index.html`, so page refreshes work.

**Gotcha worth knowing:** the common shortcut of turning 403 and 404 errors into `index.html` applies to the whole distribution, so real API 404s would come back as HTML. The CloudFront Function avoids that by touching only the frontend behaviour.

### 13.4 Deployment pipeline

On every pull request, `ci.yml` runs lint, type checks, backend and frontend tests, a migration check, and a Docker build. On merge to `main`, `deploy.yml` runs:

1. Assume the deploy role through OIDC.
2. Build the backend image for `linux/arm64`, tag it with the commit SHA, push it to ECR.
3. Send an SSM Run Command to the instance: pull the image, run `alembic upgrade head`, restart the API container, then call `/api/v1/health`.
4. Build the frontend, sync it to S3, invalidate `/index.html` in CloudFront.
5. Fail the workflow if the health check does not pass within 60 seconds.

**Rollback:** rerun the deploy with the previous commit's image tag. Migrations are backward compatible for one release (section 8.3), so the old version still runs.

### 13.5 Observability

- Docker's `awslogs` driver ships container logs to CloudWatch Logs, `/lydara/demo/api`, kept 14 days. Logs are JSON with a request ID on every line.
- Alarms, each emailing you through SNS: instance status check failed (with automatic recovery), CPU above 80% for 15 minutes, and more than 5 error log lines in 5 minutes.
- One AWS Budget at $20 a month with alerts at $10, $15 and $20, plus Cost Anomaly Detection.
- Every resource is tagged `Project=Lydara` and `Env=demo` so cost reports group cleanly.

### 13.6 Backups and nightly jobs

- A systemd timer runs `pg_dump` at 03:00 UTC, compresses it, and uploads it to the backup bucket. S3 expires dumps after 14 days.
- A second timer at 03:30 UTC resets the demo database from `seeds/demo.json`.
- The restore runbook (`docs/runbooks/restore.md`) is written and practised once in M4. A backup you have never restored is only a hope.

### 13.7 Terraform layout

- `infra/terraform/bootstrap/`: run once by hand. Creates the state bucket and the GitHub OIDC provider and role.
- `infra/terraform/modules/`: `network`, `edge` (CloudFront, S3, function), `compute` (EC2, roles, security group), `observability`.
- `infra/terraform/envs/demo/`: wires the modules together. State in S3 with native lock files (Terraform 1.11 or later).
- `infra/terraform/envs/lab/` (M8): ECS Express Mode and RDS, created for a few hours at a time and destroyed.

### 13.8 Later: the managed services lab (M8)

After Phase 1 works, build the same app on ECS Express Mode with Fargate, an Application Load Balancer and RDS PostgreSQL in `envs/lab`. It costs about $0.06 an hour while it exists, so 100 hours is about $6. Then destroy it and write an ADR comparing the two designs on cost, operations and reliability.

## 14. Testing strategy

Most tests target the pure domain, because that is where a wrong number would hurt and where tests are fastest. No test ever touches the network.

| Level | What it covers | Tools | Runs |
|---|---|---|---|
| Domain unit | Every formula in section 7, using the worked examples in section 3 as exact `Decimal` assertions | pytest | Every commit |
| Property | Invariants: weights sum to 1, simulator trades sum to 0, a sell never changes average cost, replay order does not matter for same-day buys | Hypothesis | Every commit |
| Service and repository | Oversell detection, cache freshness and stale fallback, with fake providers and a real Postgres | pytest, Postgres in Docker | Every commit |
| API | Status codes, error shapes, `meta` block, validation messages | FastAPI TestClient | Every commit |
| Provider contract | Parsing of recorded real responses, including malformed ones | pytest with JSON fixtures | Every commit |
| Migrations | Upgrade from an empty database to head, then down one step | Alembic in CI | Every commit |
| Frontend | Components, forms, formatting, error states | Vitest, Testing Library | Every commit |
| Smoke | Deployed demo answers `/api/v1/health` and loads the home page | curl in the deploy workflow | Every deploy |

**Rules**

- Domain coverage at least 90%, everything else at least 75%, enforced in CI.
- Time is frozen in tests. Services take the current time as an argument, so tests pass any date they need.
- A bug fix starts with a failing test that reproduces it.
- Golden numbers in tests are checked by hand or in a spreadsheet first, never copied from the code's own output.
- Browser end-to-end tests (Playwright) are deferred until after M6. They are slow and brittle while pages still change weekly.

## 15. Repository structure and engineering conventions

One repository holds the backend, frontend, infrastructure and docs, so one pull request can change an endpoint, its page and its documentation together.

```
lydara/
├── backend/
│   ├── app/
│   │   ├── main.py              # app factory, router registration
│   │   ├── config.py            # settings from environment (pydantic-settings)
│   │   ├── api/v1/              # one router per module
│   │   ├── domain/              # pure math: money, growth, positions, allocation, fundamentals, provenance
│   │   ├── modules/
│   │   │   ├── portfolio/       # service.py, repository.py, schemas.py
│   │   │   ├── watchlist/
│   │   │   ├── securities/
│   │   │   ├── market_data/     # service.py, cache.py, providers/{finnhub,sec_edgar,fixtures}.py
│   │   │   ├── tools/           # growth projection, allocation simulator
│   │   │   └── research/
│   │   ├── db/                  # SQLAlchemy base, models, session
│   │   └── platform/            # logging, errors, rate limit, origin check, health
│   ├── migrations/              # Alembic
│   ├── seeds/demo.json
│   ├── tests/                   # unit/, property/, integration/, api/, contract/fixtures/
│   ├── pyproject.toml, uv.lock
│   └── Dockerfile
├── frontend/
│   ├── src/app/, src/features/<feature>/, src/shared/
│   └── package.json, vite.config.ts
├── infra/terraform/             # bootstrap/, modules/, envs/demo/, envs/lab/
├── ops/                         # deploy.sh, backup.sh, reset_demo.sh, systemd units
├── docs/                        # architecture.md, adr/, runbooks/
├── .github/workflows/           # ci.yml, deploy.yml
├── compose.yaml                 # local: api, db, frontend dev server
├── Makefile                     # dev, test, lint, migrate, seed, fmt
├── CLAUDE.md                    # short rules for Claude Code
└── README.md
```

**Conventions**

- **Branching:** trunk-based. Short branches off `main`, one pull request per small change, CI must pass, squash merge.
- **Commits:** Conventional Commits (`feat:`, `fix:`, `docs:`, `infra:`, `test:`), so history reads like a changelog.
- **Configuration:** environment variables only, read once in `config.py`. `.env.example` lists every variable with a fake value; `.env` is git-ignored.
- **Errors:** raise domain exceptions (`OversellError`); a single handler maps them to problem-details responses.
- **Logging:** JSON lines with timestamp, level, request ID, route and duration. Never log full request bodies, so transactions do not end up in logs.
- **Naming:** files and functions in `snake_case`, classes in `PascalCase`, React components in `PascalCase.tsx`, hooks start with `use`.
- **Decisions:** any change to section 4 needs a new ADR in `docs/adr/NNNN-title.md`.
- **README:** what Lydara is, a screenshot, the architecture diagram, how to run it locally in three commands, and links to the docs. It is the first thing a recruiter opens.

## 16. Development milestones

Nine milestones in four stages. The calculator ships to AWS before the portfolio exists, so you learn the whole delivery path on the simplest feature and every later feature deploys itself. No dates: each milestone is done when its definition of done is met.

*Ship the calculator to AWS before building the portfolio.*

```mermaid
flowchart LR
    subgraph Foundation["Foundation: set up and learn"]
        M0["M0<br/>Guardrails, skeleton"]
        M1["M1<br/>Growth calculator"]
    end
    subgraph Delivery["Delivery: put it on AWS"]
        M2["M2<br/>Terraform baseline"]
        M3["M3<br/>First deploy, CI/CD"]
        M4["M4<br/>Monitoring, backups"]
    end
    G1{{"Gate: live on AWS<br/>Calculator deployed by CI/CD"}}
    subgraph Features["Features: build the product"]
        M5["M5<br/>Portfolio, watchlist"]
        M6["M6<br/>Allocation simulator"]
        M7["M7 (stretch)<br/>Fundamentals"]
    end
    G2{{"Gate: Phase 1 done<br/>FR-1 to FR-4 pass"}}
    subgraph Optional["Optional: cloud deep dive"]
        M8["M8<br/>ECS and RDS lab"]
    end

    Foundation --> Delivery --> G1 --> Features --> G2 --> Optional
```

Once the first gate is passed, every later feature ships through the same pipeline. Phase 1 is done at the second gate; M7 and M8 are worth doing but not required.

| Milestone | Deliverables | Done when | You practise |
|---|---|---|---|
| **M0** Guardrails and skeleton | Root MFA, admin user, $20 budget with alerts, anomaly detection. Repo layout, Docker Compose with Postgres, FastAPI `/health`, React shell, CI running lint and tests, ADRs from section 4 | `docker compose up` shows the React shell calling `/health`; CI is green on a pull request | AWS account hygiene, Docker, CI basics |
| **M1** Growth calculator | `domain/growth.py` with tests, `POST /tools/growth-projection`, calculator page with chart, formula panel, data table, disclaimers | FR-1 acceptance tests pass | Pure functions, Decimal math, React forms and charts |
| **M2** Infrastructure as code | Terraform bootstrap, network, S3 and CloudFront, ECR, EC2 with roles, SSM parameters | `terraform apply` from an empty account gives a working CloudFront URL; `terraform destroy` removes everything | Terraform, VPC, IAM, CloudFront |
| **M3** First deploy and CI/CD | `deploy.yml` with OIDC, demo mode and fixtures, demo banner | Merging to `main` puts the change live with no manual step; a rollback has been tried once | OIDC, containers on EC2, SSM Run Command |
| **M4** Observability and backups | Log retention, alarms by email, nightly backup, nightly demo reset, restore runbook | A test alarm reaches your inbox; one restore has been practised and written up | CloudWatch, operations thinking |
| **M5** Portfolio and watchlist | Securities search, transactions CRUD with oversell rule, positions, summary, allocation charts, watchlist, Finnhub provider with cache | FR-2 and FR-3 acceptance tests pass; live prices locally, fixtures in demo | Data modelling, API design, caching |
| **M6** Allocation simulator | `POST /tools/allocation-simulation`, simulator page with before and after charts | FR-4 acceptance tests pass | Turning domain math into an interactive tool |
| **M7** Fundamentals and comparison (stretch) | SEC provider, concept mapping, TTM logic, comparison page | FR-5 checks pass for 5 sample companies | Messy real-world data, defensive parsing |
| **M8** Managed services lab (optional) | `envs/lab` with ECS Express Mode, load balancer and RDS; comparison ADR | Lab built, measured, destroyed for under $10 | ECS, RDS, cost trade-offs |

This numbering replaces the earlier chat numbering: the calculator stays M1, holdings move to M5, the simulator to M6 and fundamentals to M7.

## 17. Risks, open questions, and future extension

The biggest risk is not technical: it is scope creep stalling the project before anything ships. The milestone order above exists to keep something deployed and working at every step.

### 17.1 Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Scope creep, project stalls during the semester | High | Ship M0 to M3 before any new feature idea; park ideas in a `docs/ideas.md` list |
| Credits expire April 30, 2027 and the demo starts costing real money | Medium | Calendar reminder a month before; budget alerts; keep the demo or tear it down with Terraform and rebuild in minutes |
| A forgotten AWS resource runs up a bill | Medium | Budget alerts, tags, no NAT, lab environment destroyed after each session |
| Provider changes limits or terms | Medium | Provider interfaces, cache, fixtures; demo never depends on a live provider |
| SEC concept names vary by company | Medium (M7) | Mapping file with fallbacks; "not available" instead of guesses |
| 1 GiB instance runs out of memory | Low | Swap file, 2 workers, resize to t4g.small (an ADR) |
| Wrong financial number shown | High | Pure domain, hand-checked golden tests, provenance on every value |
| Frontend learning curve slows M1 | Medium | Keep M1's page simple; learn React basics first if needed |

### 17.2 Open questions

- [ ] Which 8 securities go in the demo seed? Suggested: a mix of 5 large-cap stocks and 3 broad ETFs.
- [ ] Does Finnhub's profile endpoint give a usable sector for every stock you hold? Verify at the start of M5.

### 17.3 Built-in extension points

- **Phase 2 AI assistant:** a new `assistant` module whose tools call existing services and return provenance records. The model explains and cites; it never computes a number. Login (for example Amazon Cognito) and origin TLS arrive at the same time.
- **Phase 3 analytics:** a `daily_prices` table filled by a scheduled job, and new pure functions for volatility, drawdown, correlation and beta.
- **Scheduled monitoring and alerts:** start with a timer on the server; move to EventBridge Scheduler when the app moves to ECS.
- **Multi-currency:** `currency` already exists on every row; add an FX rates table and a conversion step in the domain.
- **Scaling up:** the Docker image and Terraform modules carry over to ECS and RDS, as rehearsed in M8.

## 18. Glossary

| Term | Meaning |
|---|---|
| ADR | Architecture Decision Record: a one-page note of a decision, why it was made, and its consequences |
| Average cost | Cost basis divided by shares held; the method Canada uses for adjusted cost base |
| CIK | The SEC's 10-digit company identifier, used to fetch filings |
| Fixture | A saved, fake or recorded response used in tests and demo mode instead of a live provider |
| IaC | Infrastructure as code: cloud resources described in files (Terraform) instead of clicked together |
| Modular monolith | One deployable app split into modules with strict boundaries |
| OAC | Origin Access Control: lets only CloudFront read a private S3 bucket |
| OIDC | OpenID Connect: lets GitHub Actions get short-lived AWS credentials without stored keys |
| Problem details | The RFC 9457 standard JSON shape for API errors |
| Provenance | The source, time and method behind a number |
| SSM | AWS Systems Manager: Parameter Store for secrets, Session Manager instead of SSH, Run Command for deploys |
| Stale | A cached value older than its freshness window, shown with a badge rather than hidden |
| TTM | Trailing twelve months: the most recent four quarters of a flow figure such as revenue |
| XBRL | The tagged data format of SEC filings; each tag (such as `Revenues`) is a concept |
