# Part B — Review of the AI-written fills / P&L code

## 1. What the code is trying to do (plain English)

The trading desk gets a list of the day's **fills** from the broker. A fill is one
executed order: a symbol (which encodes the underlying, expiry, strike and
option type), BUY or SELL, a number of lots, the premium per unit, and a
timestamp.

`buildPositions` is meant to replay those fills in order and produce one
`Position` per symbol:

- **net quantity** (`qty`, in units — long positive, short negative),
- **average entry price** (`avgPrice`) for whatever is still open,
- **realised P&L** (`realised`, in rupees) from the part that was closed.

`dayPnl` then marks the remaining open quantity to the latest price (`ltp`),
adds the realised P&L, subtracts brokerage and STT, and returns four rounded
numbers for the screen: realised, unrealised, charges and total.

The idea is right. The implementation gets the two things a trading desk cares
about most — the **cost basis** and the **sign of realised P&L** — wrong, and it
understates charges. It compiles, runs and prints believable-looking rupee
amounts, which is exactly why it is dangerous.

For reference, the listing with line numbers (the numbers used below):

```ts
 1  type Fill = {
 2    id: string;
 3    symbol: string;
 4    side: 'BUY' | 'SELL';
 5    lots: number;
 6    price: number;       // premium per unit
 7    time: string;
 8  };
 9  type Position = { symbol: string; qty: number; avgPrice: number; realised: number };
10  const LOT_SIZE = 75;
11  const BROKERAGE_PER_ORDER = 20;
12  const STT_RATE = 0.001;
13  export function buildPositions(fills: Fill[]): Map<string, Position> {
14    const positions = new Map<string, Position>();
15    for (const f of fills) {
16      const qty = f.lots * LOT_SIZE;
17      const signed = f.side === 'BUY' ? qty : -qty;
18      const pos = positions.get(f.symbol) ?? { symbol: f.symbol, qty: 0, avgPrice: 0, realised: 0 };
19      if (pos.qty === 0 || Math.sign(pos.qty) === Math.sign(signed)) {
20        pos.avgPrice = (pos.avgPrice + f.price) / 2;
21        pos.qty += signed;
22      } else {
23        const closing = Math.min(Math.abs(signed), Math.abs(pos.qty));
24        pos.realised += (f.price - pos.avgPrice) * closing;
25        pos.qty += signed;
26      }
27      positions.set(f.symbol, pos);
28    }
29    return positions;
30  }
31  export function dayPnl(fills: Fill[], ltp: Record<string, number>) {
32    const positions = buildPositions(fills);
33    let realised = 0;
34    let unrealised = 0;
35    let charges = 0;
36    for (const p of positions.values()) {
37      realised += p.realised;
38      unrealised += (ltp[p.symbol] - p.avgPrice) * p.qty;
39    }
40    for (const f of fills) {
41      const turnover = f.price * f.lots;
42      charges += BROKERAGE_PER_ORDER;
43      charges += turnover * STT_RATE;
44    }
45    const total = realised + unrealised - charges;
46    return {
47      realised: Math.round(realised),
48      unrealised: Math.round(unrealised),
49      charges: Math.round(charges),
50      total: Math.round(total),
51    };
52  }
```

## 2. Problems found

### Bug 1 (critical) — realised P&L has the wrong sign for short positions

**Line 24:** `pos.realised += (f.price - pos.avgPrice) * closing;`

This formula only works while the position is **long**. When the desk is short
(`pos.qty < 0`), a profit is made by buying back **below** the entry price, so
`f.price - pos.avgPrice` is negative — but the profit is positive. The code has no
`Math.sign(pos.qty)` (or equivalent) factor.

Example: sell 1 lot at 100, buy back at 80.

- Correct: `(100 − 80) × 75 = +₹1,500`.
- Code: `(80 − 100) × 75 = −₹1,500`.

**What the trader sees:** every winning short-close is booked as a loss and every
losing short-close as a profit. Because most option desks are net short premium,
the daily realised number is effectively inverted. A genuinely losing day can be
displayed as a winning one — the exact failure the brief warns about.

### Bug 2 (critical) — the first fill is averaged against a zero cost basis

**Lines 18–20:** the new position starts at `avgPrice: 0`, and the “opening or
adding” branch always runs `pos.avgPrice = (pos.avgPrice + f.price) / 2`.

On the **first** fill this computes `(0 + 100) / 2 = 50`, not `100`. The open
position's cost basis is half the true entry price until a second fill arrives.

Example: buy 1 lot at 100, LTP 100. Correct unrealised P&L is ₹0; the code shows
`(100 − 50) × 75 = +₹3,750` of profit that does not exist. Sell 1 lot at 100 and
the same bug shows a fictitious **loss** of ₹3,750.

**What the trader sees:** a brand-new, unchanged position already shows a large
profit or loss, and total P&L is wrong by half the premium × units on every
freshly opened symbol.

### Bug 3 (critical) — `avgPrice` is an unweighted average, so adding lots corrupts the cost basis

**Line 20:** averaging two prices with `/2` ignores **how many units** are at each
price. Buying 2 lots at 100 then 1 lot at 130 should give
`(2×100 + 1×130)/3 = 110`; the code gives `(100 + 130)/2 = 115`. It also ignores
whether the first fill was 1 lot or 10 lots.

**What the trader sees:** unrealised P&L and the eventual realised P&L are both
wrong by the difference in cost basis, and the error grows with position size —
exactly when it matters most. The displayed “average price” on the position
screen is not the average price.

### Bug 4 (high) — charges use turnover without lot size, so STT is understated 75×

**Line 41:** `const turnover = f.price * f.lots;`

Premium turnover in rupees is `price × lots × lot size`. With `LOT_SIZE = 75`,
the code charges STT on 1/75th of the real turnover. A ₹500 premium for 1 lot is
₹37,500 of turnover; the code bills STT on ₹500.

**What the trader sees:** charges look almost free, so the **net** P&L looks
better than it is. On a busy day the missing STT is the difference between a
small profit and a loss. (This also means the reported “charges” line cannot be
reconciled with the broker's contract note.)

### Bug 5 (high) — lot size is hard-coded to 75 for every symbol

**Lines 10 and 16:** `const LOT_SIZE = 75` is applied to every fill, but the
symbol field explicitly includes BANKNIFTY, whose lot size is different from
NIFTY's (and lot sizes change over time). Applying NIFTY's 75 to a BANKNIFTY
fill multiplies quantity, P&L and charges by the wrong factor — currently more
than 2× too large.

**What the trader sees:** BANKNIFTY positions show roughly double the real P&L
and risk. Hard-coding a market-wide constant also means the code silently breaks
the day an exchange changes a lot size.

### Bug 6 (high) — STT is charged on buys as well as sells

**Line 43:** STT is added for **every** fill. For options, STT is charged on the
**sell** side of the premium (and on exercise/settlement), not on purchases.
Adding it to BUY fills inflates charges, and it compounds with Bug 4.

**What the trader sees:** the charges line is wrong in the opposite direction
from Bug 4 — on buy-heavy days it overstates charges, so P&L is understated. Two
charge bugs pulling in different directions make the number impossible to trust
or reconcile.

### Bug 7 (medium) — a reversal keeps the old average price for the new side

**Lines 23–25:** when the closing quantity is smaller than the incoming fill, the
code closes the old position correctly (apart from Bug 1) but adds the entire
signed quantity and leaves `avgPrice` unchanged. Example: short 1 lot at 100, then
buy 2 lots at 80. The extra 1 lot is now **long**, but its cost basis is still 100
instead of 80.

**What the trader sees:** after a reversal the position is shown on the wrong
side of the market — immediately apparently profitable or loss-making by the full
distance between the old and new price. The next close then books the wrong
realised amount too.

### Bug 8 (medium) — a missing LTP turns the whole day into `NaN`

**Line 38:** `ltp[p.symbol]` is used without a guard. If the broker's LTP map
does not contain a symbol (halted contract, expired series, typo, illiquid
strike), the subtraction is `undefined - number = NaN`. `NaN` propagates through
`unrealised` and `total`, and `Math.round(NaN)` is `NaN`.

**What the trader sees:** either a blank/`NaN` total for the whole day, or — if
the UI coerces it — a zero that hides a real position. One missing quote should
degrade one position with a warning, not poison the entire report.

### Bug 9 (medium) — brokerage is charged per fill, not per order

**Line 42:** `charges += BROKERAGE_PER_ORDER` runs inside the fill loop. A single
order can be executed in several fills (partial fills), and most brokers charge
per **executed order**, often with a per-day cap, not per fill. A 5-fill order is
billed 5 × ₹20.

**What the trader sees:** charges are overstated on exactly the days with heavy
execution — the days the desk trades most. Combined with Bug 4, the net charge
number is not tied to any real contract note.

### Bug 10 (medium) — the function assumes the day's fills are the whole history

**Lines 31–38:** `buildPositions` starts from an empty map. The brief says the
desk receives _the day's_ fills, but a position opened yesterday and closed today
appears as a brand-new short today (a SELL closing fill is treated as an opening
short). Its realised P&L is never booked and its unrealised leg is fiction.

**What the trader sees:** overnight positions are misclassified, so the “day's
P&L” can omit the largest realised event of the day. The function needs opening
positions (or all historical fills) as an input, not just today's fills.

### Bug 11 (low/medium) — no validation of fills

**Lines 16–17:** `f.lots` and `f.price` are not checked. `lots = 0` silently
creates a position with no quantity, a negative `lots` flips the side, and a
non-numeric price produces `NaN`. The broker feed is external input; it should be
validated at the boundary like any other DTO.

**What the trader sees:** corrupt or partial broker data is rendered as a
plausible position instead of being rejected and flagged.

### Bug 12 (low) — the total does not equal the sum of the displayed components

**Lines 45–50:** `realised`, `unrealised` and `charges` are each rounded, but
`total` is rounded from the **unrounded** sum. With fractional values the four
numbers on screen can differ by ₹1–₹3 from `realised + unrealised − charges`.
Finance UIs must foot exactly.

**What the trader sees:** a total that does not add up — small, but it destroys
trust in every other number on the page, and it makes automated reconciliation
fail.

**Not counted as one of the twelve, but worth noting:** the code also omits
exchange transaction charges, SEBI turnover fees, GST, stamp duty and the
sell-side/exercise distinction in STT. The three illustrative constants may be
deliberate for the exercise, but a real contract-note reconciliation needs the
full charge schedule.

## 3. Ranking — most to least dangerous for a trader

| Rank | Bug                                 | Why it ranks here                                                                                                |
| ---- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| 1    | **Sign of realised P&L for shorts** | Inverts the number the desk banks. A losing day reads as a winning day for the most common (short-premium) book. |
| 2    | First fill averaged with zero       | Every fresh position instantly shows a large fake P&L; affects all symbols from the first trade.                 |
| 3    | Unweighted average price            | Corrupts cost basis on every add; scales with size and contaminates realised and unrealised.                     |
| 4    | Turnover omits lot size             | Understates STT 75×; makes net P&L look better than reality.                                                     |
| 5    | Hard-coded lot size                 | Wrong quantity/risk by >2× for BANKNIFTY; silently wrong after any lot-size change.                              |
| 6    | STT on buys                         | Overstates charges; combined with #4 the charges line is unreconcilable.                                         |
| 7    | Reversal keeps old average          | Position shown on the wrong side with a fictional entry.                                                         |
| 8    | Missing LTP → NaN                   | Wipes out the whole report for one bad quote.                                                                    |
| 9    | Brokerage per fill                  | Overstates charges on high-execution days.                                                                       |
| 10   | Day fills treated as full history   | Misclassifies overnight positions; can omit the day's biggest realised P&L.                                      |
| 11   | No fill validation                  | Corrupt broker data becomes a plausible position.                                                                |
| 12   | Rounded components ≠ total          | Small visual inconsistency; breaks reconciliation trust.                                                         |

**Why Bug 1 is the top one.** The brief's test is whether a losing day can look
like a winning one. Bugs 2 and 3 inflate **unrealised** profit, which a trader
can still sanity-check against the market. Bug 1 flips the sign of **realised**
P&L — the part that is already settled and is used for the day's P&L statement,
bonus and risk review. A desk that primarily sells options will see profitable
short closes booked as losses and losing short closes booked as gains. It is also
the hardest to notice from the screen: the amounts are plausible and the total is
self-consistent; only the sign is wrong. That makes it both the most damaging and
the most deceptive.

## 4. One unit test that would have caught the most dangerous problem

The test below builds a short position and closes it lower — a winning trade —
and asserts a **positive** realised P&L. The current code returns `-1500`.

```ts
import { buildPositions } from './pnl';

describe('buildPositions – realised P&L sign', () => {
  it('books a profit when a short is bought back lower', () => {
    const fills = [
      {
        id: '1',
        symbol: 'NIFTY 29DEC 24000 CE',
        side: 'SELL' as const,
        lots: 1,
        price: 100,
        time: '2026-12-01T09:20:15+05:30',
      },
      {
        id: '2',
        symbol: 'NIFTY 29DEC 24000 CE',
        side: 'BUY' as const,
        lots: 1,
        price: 80,
        time: '2026-12-01T14:10:00+05:30',
      },
    ];

    const position = buildPositions(fills).get('NIFTY 29DEC 24000 CE')!;

    // Short 75 at 100, bought back at 80 -> (100 - 80) * 75 = +1500.
    expect(position.realised).toBe(1500);
    expect(position.qty).toBe(0);
  });
});
```

Measured against the submitted code this fails with `-1500`, so it catches the
top bug. (A second assertion on a single opening fill would catch Bug 2:
`buildPositions([buyOneLotAt100]).get(...)!.avgPrice` should be `100`, not `50`.)

## 5. Did I use AI for this part?

Yes. I used AI to generate a first candidate list of bugs from the snippet, then
checked every claim by hand with small numerical examples. The AI found the
inverted short P&L, the zero-basis average and the missing lot size in turnover.
It **missed** the reversal average-price reset (Bug 7), the carried-position
assumption (Bug 10) and the rounding mismatch (Bug 12), and it initially claimed
the brokerage line was correct “because brokers charge per fill”. I added those
after walking through long, short, add, partial close and reversal cases with
pencil and paper. The line numbers, rupee examples and ranking above are mine.
