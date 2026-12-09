# Part C — Written answers

## 1. System design: where to compute Greeks, how to push, what to cache

Greeks are a property of an **option contract**, not of a user: delta, gamma,
theta and vega depend on spot, strike, time, rate and IV only. So compute them
**once per strike per expiry**, not per user. Two underlyings × 200 strikes =
400 contracts per tick; one pricing worker can solve IV and Greeks for all of
them every second.

Per-user work is only **aggregation**: look up each saved leg's contract Greeks,
multiply by signed quantity × lot size, and sum. 2,000 users × 4 legs is 8,000
multiplications per tick — trivial compared with pricing.

Cache per `(underlying, expiry, strike, type)` with a chain version or timestamp:
the IV and Greeks for each contract, plus the latest spot. Recompute only when
the spot tick or time bucket changes; never store per-user P&L as the source of
truth. Keep strategy legs in Postgres and chain snapshots in Redis/Mongo.

Push with **WebSockets** (Socket.IO) or **SSE**, never polling. Publish chain
changes over Redis pub/sub, coalesce to about 1 Hz, and send deltas (only strikes
that changed) rather than the full chain. The browser can aggregate its own legs
from per-contract Greeks; alternatively a fan-out service emits per-user result
deltas. On reconnect, resend a full snapshot, then resume deltas. Throttle and
batch per socket so a fast market cannot flood slow clients.

## 2. Why a user's iron-condor delta differs from the broker by ~20%

Net delta is a sum of four leg deltas, so a 20% difference is usually an input
difference, not a bug in addition. Likely causes:

1. **Different IVs.** The broker may use its own vol surface, bid/ask/mid instead
   of LTP, or a different IV solver. Delta is sensitive to IV, especially on the
   wings of a condor.
2. **Different time convention.** Calendar vs trading days, 15:30 vs 15:29,
   timezone, or a holiday-adjusted expiry. One day on a weekly option moves delta
   materially.
3. **Different underlying.** Many brokers compute Greeks on the **futures**
   price (Black-76), not spot; the basis shifts every strike's delta.
4. **Rate/dividend assumptions** (continuous vs discrete, different risk-free
   rate).
5. **Quantity/scale.** Delta per unit vs per lot (×75), signed vs absolute
   quantity, wrong lot size, or the broker showing position delta after netting
   other legs.
6. **Sign convention** for sold legs, or stale spot/leg premiums on one side.

How I would isolate it: compare **per leg**, not just the net, at one timestamp.
Feed the broker's published IV for each leg into my formula — if the leg deltas
then match, the difference is IV; if not, it is the model/inputs. Then bump one
input at a time (T by one day, r by 1%, spot/futures by the basis) and see which
reproduces the 20%. Also confirm lot-size scaling and that both platforms use the
same expiry and strike series.

## 3. The exact prompt behind “Explain this strategy”

The system prompt is `EXPLAIN_SYSTEM_PROMPT` in
`apps/api/src/explain/prompt.ts`:

```text
You are OptionLens' explanation assistant. You explain an options strategy to a complete beginner.

Hard rules:
1. Use ONLY the numbers in the JSON payload. Never calculate, estimate or invent a price, Greek, strike, premium or result. If a value is null or missing, say it is unavailable.
2. Respect the sign of every leg: SELL means short. A short option receives premium, loses when the underlying moves against it, and can have unlimited risk. Never describe a sold leg as bought.
3. Explain what the trader is betting on, the worst case, and how time (theta) and volatility (vega) affect the position.
4. Do not give investment advice, recommendations, or call a strategy "good", "safe" or "suitable". Finish with the exact sentence: "This is a mechanical description, not investment advice."
5. Use plain English and three short paragraphs. Explain any jargon in one line.
```

The user message is `Explain this strategy using only these numbers:` followed by
a JSON object containing the strategy name, net premium, max profit, max loss,
breakevens, time to expiry, net Greeks, and per-leg side/type/strike/lots/premium/IV.

**How the guardrails work.** The model never receives browser-typed numbers: the
API reloads the saved strategy and recomputes the result server-side, then sends
only that JSON. Rule 1 forbids arithmetic, so the model cannot “helpfully”
recompute a premium. Rule 2 is explicit that SELL means short and that a sold leg
must never be described as bought — the failure mode that matters most for a
straddle. Rule 4 bans recommendations and “safe/good/suitable”, and pins an exact
disclaimer sentence, which is easy to assert in a test. Rule 5 keeps it readable.
The mock provider follows the same structure without an LLM.

**Bad output I saw.** An early prompt omitted rules 2 and 4. For a short
straddle, the model wrote “you have bought a call and a put, so you profit if the
market moves either way” and called it “a safe way to earn steady income” — three
errors: wrong side, wrong payoff direction, and advice. I added the leg-sign rule,
included `side` and net Greeks in the payload, and added the banned-words rule
plus the exact disclaimer. A second check is adversarial: the prompt input for a
short straddle has `maxLoss: "Unlimited"`, and the output must say unlimited risk.

## 4. The volatility smile/skew and why one IV per strike is wrong

Black–Scholes assumes one constant volatility for every strike. In real index
options the IV that reproduces each market price **varies by strike**. Plotted
across strikes this is the **volatility smile**; equity indices usually show a
downward **skew**, with out-of-the-money puts at higher IV than ATM calls because
investors pay for crash protection. Far wings can turn up again.

Using one IV for all strikes misprices everything away from the money and makes
the Greeks wrong. Delta and gamma on an iron condor's wings — where the risk
sits — depend heavily on wing IV, and a single vega cannot represent sensitivity
to a skew move.

OptionLens already solves a separate IV per leg, so a saved condor uses four
IVs. But the “today” curve holds each IV fixed as spot moves. Next I would fit an
IV surface over strike × expiry (cubic or SVI/SABR) with no-arbitrage checks,
re-price scenario spots from the surface (sticky-strike or sticky-delta), and
fall back to a fitted value only when a strike has no quote.

**Sources:** Wikipedia, “Volatility smile”
(<https://en.wikipedia.org/wiki/Volatility_smile>); Investopedia, “Volatility
Smile” (<https://www.investopedia.com/terms/v/volatilitysmile.asp>); Hull,
_Options, Futures and Other Derivatives_, smile/skew chapter.

## 5. Explaining the risk of selling naked straddles to a friend

“Selling options wins small most of the time, but that is not safety. Imagine
picking up coins in front of a bulldozer: most days you keep them, one day you
don't.

A straddle sells both a call and a put. You collect a small amount up front. If
the market stays still, you keep it. If it moves sharply either way, your loss
grows point by point, and on the upside there is no ceiling. One big move can
wipe out months of steady gains, and your broker may demand more margin exactly
when you are losing.

The 80% counts how often you win, not how much. Earning ₹1,000 many weeks and
losing ₹1,00,000 once can still ruin you. Position size and a plan for the bad
day matter more than the win rate.”
