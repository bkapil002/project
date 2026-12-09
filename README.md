# OptionLens

OptionLens is a small options strategy analyser for NIFTY/BANKNIFTY-style index
options. Upload an option-chain snapshot, build a one-to-four-leg strategy, and
see its exact payoff, maximum profit/loss, breakevens, implied volatilities and
Greeks — at expiry and “today”.

Built for the Full Stack Developer – Round 1 assignment.
[`SUBMISSION_CHECKLIST.md`](./SUBMISSION_CHECKLIST.md) maps every requirement in
the brief to the code and lists the external steps (repo, deploy, recording).

## Demo

- **Live app:** <https://optionlens-peach.vercel.app>
- **Demo login:** `demo@optionlens.app` / `demo1234`
- **Sample chain:** [`sample-option-chain.csv`](./sample-option-chain.csv)
  (spot `24000`, lot size `75`, snapshot `2026-12-01T09:20:15+05:30`,
  expiry `2026-12-29`)

Everything runs with one command once Docker is installed:

```bash
docker compose up --build
```

- Web: <http://localhost:3000>
- API: <http://localhost:4000/api>
- Postgres: `localhost:5432` · MongoDB: `localhost:27017`

## What it does

- Email/password sign up and login (bcrypt hashes, JWT bearer tokens).
- CSV option-chain upload with row-level validation. It rejects bid above ask,
  negative prices, duplicate strike + type, inconsistent symbol/expiry and a
  snapshot at/after expiry, and shows the failing line numbers.
- Strategy builder with 1–4 legs (BUY/SELL, CE/PE, strike, lots). Premiums are
  filled from the chain. Presets: long straddle, bull call spread, iron condor.
- Pure TypeScript engine: Black–Scholes pricing, IV solver, per-leg and net
  Greeks, exact expiry payoff, exact breakevens, max profit/loss, and a
  Black–Scholes “today” curve.
- Results page with payoff chart (expiry + today), legs/Greeks table, net
  Greeks, net premium, max profit/loss and breakevens.
- “Explain this strategy”: an LLM explains the saved result in plain English.
  Mock provider by default; OpenAI provider when `EXPLAIN_PROVIDER=openai` and a
  key are present. The prompt lives in one file and forbids inventing numbers or
  giving advice.
- Nice-to-have implemented: an **IV smile chart** for the uploaded chain
  (one solved IV per strike for calls and puts).
- Abuse protection: a dependency-free, in-memory **rate limiter** runs before
  the JWT guard. Login/signup are capped at 8–10 requests per minute per IP,
  explanations at 6, uploads at 12, and every route has a 120/min default. The
  API also sets `trust proxy` so the client IP is read correctly behind Render.

## Architecture

```
┌──────────────────────────────┐        ┌──────────────────────────────┐
│ Next.js 14 (App Router)      │  HTTPS │ NestJS REST API              │
│ React 18 + Recharts          │ ─────► │ JWT guard, DTO validation,   │
│ app/, components/, lib/      │        │ global exception filter      │
└──────────────────────────────┘        └───────────┬──────────────────┘
                                                    │
                         ┌──────────────────────────┼─────────────────────┐
                         │                          │                     │
                 ┌───────▼────────┐      ┌──────────▼───────┐   ┌─────────▼─────────┐
                 │ PostgreSQL     │      │ MongoDB          │   │ @optionlens/engine│
                 │ Prisma         │      │ Mongoose         │   │ pure TypeScript   │
                 │ users,         │      │ chain snapshots, │   │ BS, IV, Greeks,    │
                 │ strategies,    │      │ result snapshots │   │ payoff, breakevens │
                 │ legs           │      │                  │   │ (no DB / HTTP)     │
                 └────────────────┘      └──────────────────┘   └───────────────────┘
```

- **`packages/engine`** — pure functions only. It is imported by the API and by
  its own Jest tests; it has no Nest, Prisma or Mongoose imports.
- **`apps/api`** — NestJS modules: `auth`, `chains`, `strategies`, `engine`,
  `explain`, `prisma`, plus a global JWT guard and exception filter.
- **`apps/web`** — Next.js App Router. Client-side session in `localStorage`,
  `RequireAuth` gate, upload → builder → results flow.
- **PostgreSQL** stores relational data (users, strategies, legs) through Prisma
  migrations.
- **MongoDB** stores the uploaded chain documents and a result snapshot each time
  a strategy is saved or recomputed.

## UI notes

- **Landing page (`/`):** dark glass marketing page with the iron-condor payoff
  sample, feature cards, a three-step panel and a demo CTA. The indigo-to-cyan
  gradient is reserved for the logo and the loading progress bar.
- **Loading states:** `/loading/engine` previews the engine calculation card
  (progress bar, five step states, cancel link). `/loading/results` previews the
  results skeleton. The real results route also ships
  `app/app/results/[id]/loading.tsx`, which renders the same skeleton while a
  saved strategy loads.
- **Shared chrome:** the landing page and every authenticated page use the same
  `TopBar`/`Navbar` logo mark, `Footer` and `/icon.svg` favicon, so navigation
  never changes look between routes.
- **Design tokens:** Tailwind v3 is configured in
  [`apps/web/tailwind.config.ts`](./apps/web/tailwind.config.ts) with the
  OptionLens palette, glass shadow, Inter/JetBrains Mono families and the float /
  shimmer / spinner animations. Inter is the text face; every numeric value in
  the new screens uses JetBrains Mono.
- **Accessibility:** real links and buttons, visible focus rings, 4.5:1 text
  contrast, descriptive SVG labels, and `prefers-reduced-motion` disables the
  floating chip, spinner and skeleton shimmer.

## Running locally (without Docker)

Prerequisites: Node 20+, a local PostgreSQL and MongoDB (or run just the
databases with `docker compose up -d postgres mongo`).

```bash
cp .env.example .env          # fill in secrets; never commit .env
npm install
npm run prisma:generate       # generates @prisma/client
npm run build:engine          # the API imports the built engine package

# first time only:
npx prisma migrate deploy --schema apps/api/prisma/schema.prisma

# terminal 1
npm run dev:api               # http://localhost:4000/api

# terminal 2
npm run dev:web               # http://localhost:3000
```

`npm test` runs the engine suite (14 tests) from the repository root.
`npm run lint` runs ESLint over the API, web and engine sources;
`npm run format:check` verifies Prettier formatting (`npm run format` writes it).

## Environment variables

See [`.env.example`](./.env.example). Important ones:

| Variable               | Meaning                         | Default                    |
| ---------------------- | ------------------------------- | -------------------------- |
| `DATABASE_URL`         | PostgreSQL connection string    | compose service `postgres` |
| `MONGODB_URI`          | MongoDB connection string       | compose service `mongo`    |
| `JWT_SECRET`           | JWT signing secret              | dev value — change it      |
| `RISK_FREE_RATE`       | Continuously compounded rate    | `0.065`                    |
| `SEED_DEMO`            | Create the demo user on boot    | `true`                     |
| `EXPLAIN_PROVIDER`     | `mock` or `openai`              | `mock`                     |
| `OPENAI_API_KEY`       | Required only for `openai`      | empty                      |
| `NEXT_PUBLIC_API_URL`  | Browser-facing API origin       | `http://localhost:4000`    |
| `CORS_ORIGIN`          | Comma-separated allowed origins | `http://localhost:3000`    |
| `RATE_LIMIT_MAX`       | Default requests per IP/route   | `120`                      |
| `RATE_LIMIT_WINDOW_MS` | Default window in milliseconds  | `60000`                    |

The limiter is intentionally per-process and dependency-free: it is correct for
the single-instance demo deployment, while a multi-instance production setup
would move the same policy to Redis or the API gateway. The health probe is
exempt so platform checks are never throttled.

## API

All routes are under `/api`. Everything except `/auth/login`, `/auth/signup` and
`/health` requires `Authorization: Bearer <jwt>`.

| Method   | Route               | Purpose                                                          |
| -------- | ------------------- | ---------------------------------------------------------------- |
| `POST`   | `/auth/signup`      | Create a user, return JWT                                        |
| `POST`   | `/auth/login`       | Log in, return JWT                                               |
| `GET`    | `/auth/me`          | Current user                                                     |
| `POST`   | `/chains`           | Multipart CSV upload (`file`, `spot`, `lotSize`, `snapshotTime`) |
| `GET`    | `/chains/:id`       | Fetch one chain snapshot                                         |
| `GET`    | `/chains/:id/smile` | Solved IV per strike (calls and puts)                            |
| `POST`   | `/engine/preview`   | Pure calculation, nothing saved                                  |
| `POST`   | `/strategies`       | Validate, compute and save a strategy                            |
| `GET`    | `/strategies`       | List the current user’s strategies                               |
| `GET`    | `/strategies/:id`   | Saved strategy + stored result                                   |
| `DELETE` | `/strategies/:id`   | Delete a strategy                                                |
| `POST`   | `/explain`          | LLM/mock explanation for a saved strategy                        |
| `GET`    | `/health`           | Liveness probe                                                   |

Example preview request:

```bash
curl -s http://localhost:4000/api/engine/preview \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
    "spot": 24000, "lotSize": 75,
    "expiry": "2026-12-29",
    "snapshotTime": "2026-12-01T09:20:15+05:30",
    "rate": 0.065,
    "legs": [
      { "side": "BUY",  "type": "CE", "strike": 24000, "lots": 1, "ltp": 461.69 },
      { "side": "SELL", "type": "CE", "strike": 24200, "lots": 1, "ltp": 372.83 }
    ]
  }'
```

## How the engine works

### 1. Time to expiry

Expiry is fixed at **15:30 IST** on the expiry date. The engine converts that to
10:00 UTC and subtracts the snapshot instant, then divides calendar days by 365.
A snapshot at or after expiry is rejected. No trading-day adjustment is made —
this follows the assignment rule exactly.

### 2. Black–Scholes and implied volatility

European option prices, no dividends, continuously compounded rate:

```
d1 = (ln(S/K) + (r + σ²/2)T) / (σ√T)
d2 = d1 - σ√T
Call = S·N(d1) - K·e^(-rT)·N(d2)
Put  = K·e^(-rT)·N(-d2) - S·N(-d1)
```

For each leg the engine solves σ from its LTP. It first checks the no-arbitrage
bounds, then runs Newton–Raphson with analytic vega and falls back to bisection
on `[1e-6, 5]`. If no positive IV reproduces the price (below intrinsic, above
the upper bound, or no convergence), the leg is marked (`iv: null`, a reason, and
a warning) instead of throwing.

### 3. Greeks

Long-convention Greeks per unit:

- `delta`: `N(d1)` for calls, `N(d1) - 1` for puts
- `gamma`: `φ(d1) / (S·σ·√T)`
- `theta`: per calendar day (annual theta ÷ 365)
- `vega`: per 1 IV point (per 1.0 vol ÷ 100)

For a position each leg is multiplied by **−1 for SELL**, then by
**lots × lot size**. Net Greeks are the sum. This is why a short straddle shows
positive theta and negative vega.

### 4. Exact payoff, breakevens, max profit and loss

For spot `S` at expiry, each leg contributes:

- long call: `max(S − K, 0) − premium`
- short call: `premium − max(S − K, 0)`
- long put: `max(K − S, 0) − premium`
- short put: `premium − max(K − S, 0)`

times `lots × lot size`. The result is piecewise linear with corners only at
strikes. Therefore:

- **Breakevens** are found exactly: evaluate the corners and solve the linear
  segment where the sign changes; for the ray above the highest strike, solve
  `f(last) + slope·(x − last) = 0`.
- **Max profit / max loss** are the extremes at `S = 0`, the strikes, and the
  behaviour as `S → ∞` (only calls contribute to the terminal slope). If the
  slope is positive, profit is `Unlimited`; if negative, loss is `Unlimited`.
  Nothing is read off a sampled chart.

The chart is sampled only for drawing. Strikes and breakevens are inserted into
the sample set so the drawn lines hit the exact corners.

### 5. “Today” curve

Each sample spot is re-priced with Black–Scholes using that leg’s solved IV, then
compared with the entry premium:

```
todayP&L(S) = Σ  sign · (BS(S, K, T, r, IV) − LTP) · lots · lot size
```

At the entry spot this is approximately zero, which is a useful correctness
check.

## Worked example: bull call spread by hand

Using the sample chain (`S = 24,000`, lot size 75, expiry 2026-12-29):

| Leg | Action | Strike    | Premium | Units      |
| --- | ------ | --------- | ------- | ---------- |
| 1   | BUY    | 24,000 CE | ₹461.69 | 1 lot = 75 |
| 2   | SELL   | 24,200 CE | ₹372.83 | 1 lot = 75 |

1. **Net premium per unit** = `461.69 − 372.83 = 88.86` → a debit.
   **Net premium** = `88.86 × 75 = ₹6,664.50`.
2. **Spread width** = `24,200 − 24,000 = 200` per unit.
   **Max profit per unit** = `200 − 88.86 = 111.14`.
   **Max profit** = `111.14 × 75 = ₹8,335.50`.
3. **Max loss** = the net debit = **₹6,664.50** (both options can expire
   worthless).
4. **Breakeven** = lower strike + net debit per unit =
   `24,000 + 88.86 = ₹24,088.86`.

Check the payoff at a few expiry prices (per unit, then × 75):

| Expiry spot | Long 24,000 CE | Short 24,200 CE | Net/unit | Total      |
| ----------- | -------------- | --------------- | -------- | ---------- |
| 23,800      | −461.69        | +372.83         | −88.86   | −₹6,664.50 |
| 24,000      | −461.69        | +372.83         | −88.86   | −₹6,664.50 |
| 24,088.86   | −372.83        | +372.83         | 0        | ₹0         |
| 24,200      | −261.69        | +372.83         | +111.14  | +₹8,335.50 |
| 24,500      | +38.31         | +72.83          | +111.14  | +₹8,335.50 |

The API returns exactly `netPremium = 6664.5`, `maxProfit = 8335.5`,
`maxLoss = 6664.5` and `breakevens = [24088.86]` for this input. The engine test
suite asserts those numbers.

## Tests

```bash
npm test
```

The engine suite covers the assignment’s required cases plus edge cases:

- Iron condor max profit, max loss and both breakevens.
- Short straddle with an `Unlimited` loss, and Greek sign flips.
- IV solver recovering a known volatility (call and put).
- Put–call parity holding for prices from the pricer.
- Bull call spread matching the hand calculation above.
- Snapshot at/after expiry rejected.
- Missing IV marked instead of crashing.
- 1–4 leg and input validation.

## Decimals, rounding and time zones

- **Decimals:** pricing uses IEEE-754 doubles. The engine returns full precision;
  the UI rounds only for display (rupees to 0 decimals, prices to 2, IV to 2
  decimal percent). Money is never summed after rounding, so components stay
  consistent. For production accounting I would switch to integer paise or a
  decimal library and round once, at the boundary.
- **Rounding:** `Math.round`-style display rounding is applied in `lib/format.ts`
  and in the mock explainer only. Exact tests use `toBeCloseTo`, not equality.
- **Time zones:** expiry dates are civil dates interpreted at 15:30 IST
  (10:00 UTC). Snapshot timestamps are ISO strings with an offset and are stored
  as absolute instants. Postgres stores `DateTime` in UTC; Mongo stores the
  original ISO string. The UI labels the snapshot input as IST and appends
  `+05:30`. Display uses `en-IN` formatting.

## Design choices

- **Pure engine package:** the pricing/payoff module is independent of Nest,
  Prisma and HTTP, so it can be tested and reviewed line by line.
- **Two databases on purpose:** relational user/strategy data in PostgreSQL;
  document-shaped chain snapshots (thousands of rows per upload) and result
  snapshots in MongoDB.
- **Server-side explanation:** `/explain` loads the saved strategy and recomputes
  the result before calling the provider, so the model only sees server-computed
  numbers.
- **One prompt file:** `apps/api/src/explain/prompt.ts` is the single source of
  the system/user prompt, making it easy to audit for number invention and
  advice.
- **Provider interface:** `ExplainService` is an abstract class with Mock and
  OpenAI implementations, selected by env var. A provider outage falls back to
  the mock explanation with a warning.
- **Exact maths, sampled drawing:** breakevens and extremes are analytic; the
  chart is a presentation layer.
- **Tailwind + CSS:** the marketing and loading screens use Tailwind v3 with
  shared tokens in `tailwind.config.ts`; the existing authenticated pages keep
  their original CSS so the two visual systems can coexist without a rewrite.
- **Reusable UI:** `Navbar`, `Hero`, `PayoffChartCard`, `FeatureCard`,
  `LoadingCard` and `ResultsSkeleton` are standalone components with no page
  data baked into their layout.

## Known limitations / honest scope cuts

- **No live market feed.** Results are based on the uploaded snapshot; the
  “today” curve assumes the same time to expiry and the leg’s solved IV.
- **No full volatility surface.** We solve one IV per leg, which handles skew
  across strikes (the IV smile chart shows it), but we do not model term
  structure or a dynamic surface.
- **European, no dividends, continuous rate.** This matches Indian index options
  but not every product.
- **No margin, slippage, liquidity or position limits.** Max loss is the payoff
  risk, not the broker’s margin requirement.
- **No expiry/settlement automation.** Strategies are analyses, not a position
  ledger.
- **One nice-to-have only:** the IV smile chart. The IV/days slider and
  probability-of-profit were deliberately not built.
- **Screen recording and final submission email** are the remaining external
  steps; the hosted app and demo login are listed at the top of this file.
- **Rounding:** display-level only, as described above.

## Deployment

The app is Docker-first, but the free hosts usually want separate services. A
step-by-step version with the Render/Vercel settings and the recording outline is
in [`DEPLOYMENT.md`](./DEPLOYMENT.md). In short:

1. **PostgreSQL** — Neon or Supabase. Copy the connection string.
2. **MongoDB** — MongoDB Atlas. Create a database user and allow the API host.
3. **API** — Render or Railway, using `apps/api/Dockerfile` (or a Node build
   with `npm run build:engine && npx prisma generate --schema
apps/api/prisma/schema.prisma && npm run build -w @optionlens/api`). Set
   `DATABASE_URL`, `MONGODB_URI`, `JWT_SECRET`, `RISK_FREE_RATE`,
   `CORS_ORIGIN=https://<your-web-url>`, `EXPLAIN_PROVIDER`, and optionally
   `OPENAI_API_KEY`. Run `npx prisma migrate deploy --schema
apps/api/prisma/schema.prisma` once. Expose port `4000`.
4. **Web** — Vercel. Root directory `apps/web`, set
   `NEXT_PUBLIC_API_URL=https://<your-api-url>` (no `/api` suffix). Deploy.
5. Add the two URLs and the demo login to this README, then record the 5–7 minute
   walkthrough.

For a single-host demo, `docker compose up --build` starts web, API, Postgres and
Mongo together.

## Repository layout

```
.
├─ apps/
│  ├─ api/                  NestJS API, Prisma schema + migration, Dockerfile
│  └─ web/                  Next.js App Router UI, Dockerfile, sample CSV
├─ packages/
│  └─ engine/               Pure pricing/payoff engine + Jest tests
├─ docker-compose.yml
├─ sample-option-chain.csv  Copy of the demo chain (also in apps/web/public)
├─ README.md
├─ DEPLOYMENT.md            Hosted setup and 5–7 minute video outline
├─ SUBMISSION_CHECKLIST.md  PDF requirements → where each is satisfied
├─ REVIEW.md                Part B
├─ ANSWERS.md               Part C
└─ AI_USAGE.md
```

## AI usage

See [AI_USAGE.md](./AI_USAGE.md) for the prompts used, and one place where the
AI was wrong and how it was caught and fixed.
