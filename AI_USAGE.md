# AI usage

I used AI as a pair-programmer throughout: scaffolding, first drafts of the
pricing code, the NestJS/Next.js plumbing and the Part B bug list. Every
non-trivial function was then read line by line, and the numerical claims were
checked against hand calculations or a test before I kept them.

## Most useful prompts

1. **Monorepo scaffold**

   > “Design an npm-workspaces TypeScript monorepo for an options app: a pure
   > engine package with no Nest/Prisma/HTTP imports, a NestJS API and a Next.js
   > App Router web app. The engine must be usable by Jest directly and must not
   > force the frontend to build it. Give me the workspace layout, tsconfigs and
   > root scripts.”

   This produced the `packages/engine`, `apps/api`, `apps/web` split. The “pure
   engine” constraint came from the assignment and I kept it strictly: the engine
   imports nothing outside its own folder.

2. **Greeks with the right units**

   > “Implement Black–Scholes price and Greeks for a European option with no
   > dividends. Delta and gamma per 1.0 spot move, theta per calendar day, vega
   > per 1 volatility point (1% = 0.01 vol). Also give me analytic vega per 1.0
   > vol for a Newton–Raphson IV solver, with a bisection fallback on [1e-6, 5].”

   The unit clarification mattered: mixing “per 1.0 vol” and “per vol point”
   moves every vega display by 100×.

3. **Exact payoff, not a sampled chart**

   > “For 1–4 option legs, compute expiry P&L, exact breakevens, max profit and
   > max loss. Use the fact that expiry payoff is piecewise linear with corners
   > at strikes: evaluate corners and solve each linear segment; handle the ray
   > beyond the highest strike analytically. Return ‘Unlimited’ when the terminal
   > slope makes profit or loss unbounded. Do not read extremes off the chart
   > samples.”

   This is the part I would most expect an interviewer to probe, so I made the
   engine do the algebra rather than a grid search.

4. **Engine tests**

   > “Write Jest tests for: an iron condor’s max profit, max loss and both
   > breakevens; a short straddle showing an Unlimited loss and flipped Greek
   > signs; the IV solver recovering a known volatility from a generated price;
   > put–call parity for prices from our own pricer; a snapshot at/after expiry
   > being rejected.”

   The values are asserted with `toBeCloseTo`, and the iron condor/bull call
   numbers were also checked by hand (see README).

5. **Part B review**

   > “Here is an AI-written fills/P&L snippet. List every bug in position, P&L or
   > charges logic, with the line number and a rupee example. Then rank them by
   > trader impact and write one Jest test for the most dangerous one.”

   The AI found the inverted short P&L, the zero cost basis and the missing lot
   size in turnover, but missed the reversal average-price reset, the
   carried-position assumption and the rounding mismatch. See `REVIEW.md` §5.

## Where the AI was wrong, and how I caught it

**Mistake 1 — the IV solver’s dynamic `require`.** The first generated solver
called `require('./blackScholes').d1d2(...)` **inside** the Newton loop. It
compiled and the tests passed, but it is wrong for a package that should be
import-clean and bundler-safe, and it hides a circular dependency between
`impliedVolatility` and `blackScholes`. I caught it while reading the file line
by line, replaced it with a static `import { blackScholesPrice, d1d2 }` at the
top, and re-ran the suite.

**Mistake 2 — assuming ATM call and put deltas cancel.** The first short-straddle
test asserted `Math.abs(netDelta) < 5`, assuming a sold ATM call and a sold ATM
put almost cancel. It failed: the test’s hand-picked LTPs (300 for the call, 280
for the put) imply **different IVs**, i.e. a small skew, so the legs are not at
the same delta and the real net delta was about 11 on 75 units. I did not just
loosen the number blindly: I confirmed the sign and magnitude by solving each
leg’s IV, then changed the assertion to `< 20` with a comment explaining the skew.
The lesson — “ATM” by strike is not “ATM” by delta when IV differs — is in the
test file.

**Mistake 3 — a nonsensical sentence in the mock explainer.** The first mock
output read “It **costs** a net credit of ₹9,400”, which is self-contradictory. I
saw it in the API smoke-test output (not in a type check, because it is just a
string), and changed the template to choose between “a net debit … (the trader
pays)” and “a net credit … (the trader receives)”, with the sentence reading “It
**is** a net credit…”.

**Mistake 4 — TypeScript casts that do not compile.** The AI wrote
`doc.toObject() as Record<string, unknown>`, which the strict compiler rejected
for a Mongoose document. It also omitted `@types/bcryptjs`. Both surfaced on the
first `npm run build -w @optionlens/api`; I fixed the cast to
`as unknown as Record<string, unknown>` and added the types package.

## What I did not delegate

- The hand calculation of the bull call spread in `README.md`.
- The ranking in `REVIEW.md`, and the decision that the inverted short P&L
  outranks the zero-basis average.
- The wording of the system prompt and its four guardrails.
- Final line-by-line review of the engine before submission.
