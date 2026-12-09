# Submission checklist

A line-by-line map of the assignment PDF to what is in this repository, plus the
few things that must be done **outside** the repo before sending the email.

Legend: ✅ done and verified · ⬜ external step, needs your accounts.

## 0. Before you send the email (external)

- ✅ Push the repository to GitHub (public, or private and shared with the
  reviewer) — `https://github.com/bkapil002/project`.
- ✅ Deploy per `DEPLOYMENT.md`: Neon/Supabase Postgres, MongoDB Atlas, Render API
  (Docker), Vercel web — live at <https://optionlens-peach.vercel.app>.
- ✅ Confirm the demo login and the sample CSV work on the **live** URL.
- ✅ Replace the live-URL placeholder in `README.md` (line under “Demo”).
- ⬜ Record the 5–7 minute English walkthrough (`DEPLOYMENT.md` §7).
- ⬜ Send one email to HR with: repo URL, live app URL, demo login, sample CSV,
  recording link.

## 1. What to submit (PDF p.1)

- ✅ GitHub repository link — <https://github.com/bkapil002/project>.
- ✅ Live deployment link with a demo login and a sample option chain CSV —
  <https://optionlens-peach.vercel.app>. In-repo: demo login
  `demo@optionlens.app` / `demo1234`,
  [`sample-option-chain.csv`](./sample-option-chain.csv).
- ✅ `README.md` — setup, architecture, known limitations, and a
  “How the engine works” section that calculates one bull call spread by
  hand (net premium, max profit, max loss, breakeven). See
  `README.md` → “Worked example: bull call spread by hand”.
- ✅ `REVIEW.md` (Part B), `ANSWERS.md` (Part C), `AI_USAGE.md`.
- ⬜ 5–7 minute English screen recording (demo + walk through pricing/payoff code + explain one Part B mistake).

## 2. Part A must-haves (PDF p.2–3)

1. ✅ Sign up / log in with email + password, JWT, hashed passwords —
   `apps/api/src/auth/` (bcrypt, `JwtAuthGuard`), `apps/web/app/login`,
   `apps/web/app/signup`.
2. ✅ CSV upload with columns
   `symbol,expiry,strike,type,ltp,bid,ask,oi`, plus spot / lot size / snapshot
   time from a form. Rejects bid above ask, negative prices and duplicate
   strike + type, and reports the failing row numbers —
   `apps/api/src/chains/chains.service.ts`.
3. ✅ Strategy builder: 1–4 legs (BUY/SELL, CE/PE, strike, lots) with premiums
   from the chain, save, and presets for long straddle, bull call spread and
   iron condor — `apps/web/app/app/builder/page.tsx`,
   `apps/web/lib/presets.ts`.
4. ✅ Engine in the NestJS backend:
   - a. Time to expiry = snapshot → 15:30 IST (10:00 UTC) on the expiry date,
     calendar days ÷ 365; snapshot at/after expiry rejected —
     `packages/engine/src/time.ts`.
   - b. IV per leg from LTP via Newton–Raphson with analytic vega and a
     bisection fallback; config rate (default 6.5%); no dividends; unusable legs
     marked instead of crashing —
     `packages/engine/src/impliedVolatility.ts`.
   - c. Per-leg and net Greeks, correct sign for sold legs, × lots × lot size,
     theta per calendar day, vega per 1 IV point —
     `packages/engine/src/blackScholes.ts`,
     `packages/engine/src/strategy.ts`.
   - d. Exact expiry payoff, exact breakevens, max profit/loss, “Unlimited” when
     unbounded; not read off a sampled grid —
     `packages/engine/src/strategy.ts`.
   - e. “Today” P&L curve via Black–Scholes with each leg's IV, drawn next to
     the expiry payoff — `strategy.ts` (`buildPayoff`),
     `apps/web/components/PayoffChart.tsx`.
5. ✅ Results page: expiry + today chart, legs table with IV and Greeks, net
   Greeks, max profit/loss and breakevens —
   `apps/web/components/ResultView.tsx`,
   `apps/web/app/app/results/[id]/page.tsx`.
6. ✅ “Explain this strategy”: one `ExplainService` interface with a mock and a
   real OpenAI provider switched by `EXPLAIN_PROVIDER`; prompt in its own file;
   payload is server-recomputed; forbids invented numbers and advice —
   `apps/api/src/explain/` (see `prompt.ts`).
7. ✅ Engine unit tests with hand-calculated/verified results: iron condor max
   profit / max loss / both breakevens, short straddle “Unlimited” loss, IV
   solver recovering a known volatility, put–call parity —
   `packages/engine/test/engine.test.ts`. Run with `npm test`.

### Nice to have (at most one)

- ✅ **Exactly one** implemented: the IV smile chart. The IV/days slider and
  probability-of-profit were deliberately not built —
  `apps/api/src/chains/chains.service.ts` (`smile`),
  `apps/web/components/SmileChart.tsx`.

## 3. Technical requirements (PDF p.4)

- ✅ Whole project in TypeScript (apps and engine; config files are the usual
  `.js`/`.mjs` tool configs).
- ✅ `docker compose up` starts everything with no manual steps — API runs
  `prisma migrate deploy` in its container CMD; see `docker-compose.yml`,
  `apps/api/Dockerfile`.
- ✅ Frontend: Next.js App Router, upload → builder → results flows, loading and
  error states, payoff chart with Recharts.
- ✅ Backend: NestJS with modules, DTO validation (`class-validator`), a global
  auth guard and a global exception filter —
  `apps/api/src/main.ts`, `apps/api/src/common/filters/`.
- ✅ Abuse protection: dependency-free in-memory rate limiter, per route + client
  IP, running before the JWT guard. Stricter caps on login/signup (8–10/min),
  explain (6/min) and uploads (12/min), with `trust proxy` for Render —
  `apps/api/src/common/rate-limit/`.
- ✅ UI/UX: Tailwind-powered glass landing page with an annotated iron-condor
  payoff card, a reusable engine loading card and a results skeleton (real
  `loading.tsx` plus `/loading/engine` and `/loading/results` previews),
  responsive header/menu, multi-column footer, and auth pages that never
  pre-fill credentials — `apps/web/components/`, `apps/web/app/`,
  `apps/web/tailwind.config.ts`.
- ✅ Engine is a pure TypeScript module with no DB or HTTP code —
  `packages/engine/`.
- ✅ PostgreSQL (Prisma) for users, saved strategies and legs, with a committed
  migration — `apps/api/prisma/`.
- ✅ MongoDB (Mongoose) for uploaded chain snapshots **and** computed result
  snapshots — `apps/api/src/chains/schemas/`,
  `apps/api/src/strategies/schemas/result-snapshot.schema.ts`.
- ✅ AI integration: one `ExplainService` interface, real + mock providers,
  `EXPLAIN_PROVIDER` switch, prompt in `apps/api/src/explain/prompt.ts`.
- ✅ Jest tests run with one command (`npm test`).
- ✅ `docker-compose.yml` with web, api, postgres, mongo; `.env.example`; `.env`
  is git-ignored.
- ✅ Strict TypeScript, ESLint + Prettier (`npm run lint`, `npm run format:check`),
  readable commit history, and decimals/rounding/time-zone handling explained in
  `README.md` → “Decimals, rounding and time zones”.

## 4. Part B — `REVIEW.md`

- ✅ Plain-English explanation of what the code does, for a junior.
- ✅ Every problem: the line, why it is wrong in options terms, and what the
  trader sees on screen (12 bugs, more than the required eight).
- ✅ Ranked most → least dangerous, with the top one justified.
- ✅ One unit test that catches the most dangerous problem (inverted short
  realised P&L).
- ✅ Honest note on AI use and what it missed.

## 5. Part C — `ANSWERS.md`

- ✅ Five answers, each in 100–250 words (Q5 under 150 words; Q4 links two
  sources). Word counts were checked after editing.
- ✅ Q3 pastes the exact system prompt from `apps/api/src/explain/prompt.ts`
  plus a real bad output and the prompt change that fixed it.

## 6. `AI_USAGE.md`

- ✅ 3–5 most useful prompts (five).
- ✅ At least one place the AI was wrong, how it was noticed, and the fix (four).
