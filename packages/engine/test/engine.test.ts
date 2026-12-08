import {
  analyseStrategy,
  blackScholesPrice,
  impliedVolatility,
  yearsToExpiry,
} from '../src';
import { StrategyInput } from '../src/types';

const SNAPSHOT = '2026-12-01T09:20:15+05:30';
const EXPIRY = '2026-12-29';

function baseInput(overrides: Partial<StrategyInput> = {}): StrategyInput {
  return {
    spot: 24000,
    lotSize: 75,
    expiry: EXPIRY,
    snapshotTime: SNAPSHOT,
    rate: 0.065,
    legs: [],
    ...overrides,
  };
}

describe('Black-Scholes pricing', () => {
  it('satisfies put-call parity for prices from our own pricer', () => {
    const spot = 24000;
    const timeYears = 45 / 365;
    const rate = 0.065;

    for (const strike of [23000, 24000, 25000]) {
      for (const vol of [0.12, 0.2, 0.35]) {
        const call = blackScholesPrice({
          spot,
          strike,
          timeYears,
          rate,
          vol,
          type: 'CE',
        });
        const put = blackScholesPrice({
          spot,
          strike,
          timeYears,
          rate,
          vol,
          type: 'PE',
        });

        const parity = spot - strike * Math.exp(-rate * timeYears);
        expect(call - put).toBeCloseTo(parity, 6);
      }
    }
  });

  it('returns intrinsic value when time to expiry is zero', () => {
    expect(
      blackScholesPrice({
        spot: 24100,
        strike: 24000,
        timeYears: 0,
        rate: 0.065,
        vol: 0.2,
        type: 'CE',
      }),
    ).toBeCloseTo(100, 9);
  });
});

describe('Implied volatility solver', () => {
  it('recovers a known volatility from a call and a put price', () => {
    const spot = 24000;
    const strike = 24000;
    const timeYears = 30 / 365;
    const rate = 0.065;
    const trueVol = 0.18;

    const call = blackScholesPrice({
      spot,
      strike,
      timeYears,
      rate,
      vol: trueVol,
      type: 'CE',
    });
    const put = blackScholesPrice({
      spot,
      strike,
      timeYears,
      rate,
      vol: trueVol,
      type: 'PE',
    });

    const callIv = impliedVolatility(call, spot, strike, timeYears, rate, 'CE');
    const putIv = impliedVolatility(put, spot, strike, timeYears, rate, 'PE');

    expect(callIv.iv).not.toBeNull();
    expect(putIv.iv).not.toBeNull();
    expect(callIv.iv as number).toBeCloseTo(trueVol, 5);
    expect(putIv.iv as number).toBeCloseTo(trueVol, 5);
  });

  it('returns null and a reason when the price is below intrinsic value', () => {
    // Deep ITM call: spot 25000, strike 24000, ~40 days to expiry.
    const result = impliedVolatility(10, 25000, 24000, 40 / 365, 0.065, 'CE');
    expect(result.iv).toBeNull();
    expect(result.reason).toMatch(/below/i);
  });

  it('returns null for a non-positive price instead of throwing', () => {
    const result = impliedVolatility(0, 24000, 24000, 30 / 365, 0.065, 'CE');
    expect(result.iv).toBeNull();
    expect(result.reason).toMatch(/positive/i);
  });
});

describe('Time to expiry', () => {
  it('measures to 15:30 IST on the expiry date', () => {
    const expected =
      (28 * 24 * 3600 + 6 * 3600 + 9 * 60 + 45) / (365 * 24 * 3600);
    expect(yearsToExpiry(SNAPSHOT, EXPIRY)).toBeCloseTo(expected, 12);
  });

  it('rejects a snapshot at or after expiry', () => {
    expect(() => yearsToExpiry('2026-12-29T15:30:00+05:30', EXPIRY)).toThrow(
      /before 15:30 IST/,
    );
    expect(() => yearsToExpiry('2026-12-29T16:00:00+05:30', EXPIRY)).toThrow(
      /before 15:30 IST/,
    );
  });
});

describe('Strategy engine – hand-calculated results', () => {
  it('prices a bull call spread exactly', () => {
    const result = analyseStrategy(
      baseInput({
        legs: [
          { side: 'BUY', type: 'CE', strike: 24000, lots: 1, ltp: 200 },
          { side: 'SELL', type: 'CE', strike: 24200, lots: 1, ltp: 100 },
        ],
      }),
    );

    // Net debit = (200 - 100) * 75.
    expect(result.netPremium).toBeCloseTo(7500, 6);
    // Max profit = (200 spread width - 100 net debit) * 75.
    expect(result.maxProfit).toBeCloseTo(7500, 6);
    // Max loss = net debit.
    expect(result.maxLoss).toBeCloseTo(7500, 6);
    expect(result.breakevens).toHaveLength(1);
    expect(result.breakevens[0]).toBeCloseTo(24100, 6);
  });

  it('calculates an iron condor max profit, max loss and both breakevens', () => {
    const result = analyseStrategy(
      baseInput({
        legs: [
          { side: 'BUY', type: 'PE', strike: 23000, lots: 1, ltp: 50 },
          { side: 'SELL', type: 'PE', strike: 23500, lots: 1, ltp: 120 },
          { side: 'SELL', type: 'CE', strike: 24500, lots: 1, ltp: 110 },
          { side: 'BUY', type: 'CE', strike: 25000, lots: 1, ltp: 40 },
        ],
      }),
    );

    // Net credit = (120 + 110 - 50 - 40) * 75 = 140 * 75.
    expect(result.netPremium).toBeCloseTo(-10500, 6);
    expect(result.maxProfit).toBeCloseTo(10500, 6);
    expect(result.maxLoss).toBeCloseTo((500 - 140) * 75, 6);
    expect(result.breakevens).toHaveLength(2);
    expect(result.breakevens[0]).toBeCloseTo(23500 - 140, 6);
    expect(result.breakevens[1]).toBeCloseTo(24500 + 140, 6);
  });

  it('shows an unlimited loss for a short straddle and flips Greek signs', () => {
    const result = analyseStrategy(
      baseInput({
        legs: [
          { side: 'SELL', type: 'CE', strike: 24000, lots: 1, ltp: 300 },
          { side: 'SELL', type: 'PE', strike: 24000, lots: 1, ltp: 280 },
        ],
      }),
    );

    expect(result.netPremium).toBeCloseTo(-(300 + 280) * 75, 6);
    expect(result.maxProfit).toBeCloseTo((300 + 280) * 75, 6);
    expect(result.maxLoss).toBe('Unlimited');
    expect(result.breakevens).toHaveLength(2);
    expect(result.breakevens[0]).toBeCloseTo(24000 - 580, 6);
    expect(result.breakevens[1]).toBeCloseTo(24000 + 580, 6);

    // A short option position has positive theta and negative vega.
    expect(result.netGreeks.theta).toBeGreaterThan(0);
    expect(result.netGreeks.vega).toBeLessThan(0);
    // The two LTPs imply slightly different IVs (a small skew), so sold ATM
    // call + sold ATM put almost – but not perfectly – cancel delta.
    expect(Math.abs(result.netGreeks.delta)).toBeLessThan(20);
  });

  it('marks today P&L as roughly zero at the entry spot', () => {
    const input = baseInput({
      legs: [
        { side: 'BUY', type: 'CE', strike: 24000, lots: 1, ltp: 200 },
        { side: 'SELL', type: 'CE', strike: 24200, lots: 1, ltp: 100 },
      ],
    });
    const result = analyseStrategy(input);
    const atSpot = result.payoff.find((point) => point.spot === input.spot);

    expect(atSpot).toBeDefined();
    expect(atSpot!.todayPnl).toBeCloseTo(0, 3);
  });

  it('marks a leg with no valid IV instead of crashing', () => {
    const result = analyseStrategy(
      baseInput({
        legs: [
          { side: 'BUY', type: 'CE', strike: 24000, lots: 1, ltp: 0 },
          { side: 'SELL', type: 'CE', strike: 24200, lots: 1, ltp: 100 },
        ],
      }),
    );

    expect(result.legs[0].iv).toBeNull();
    expect(result.legs[0].ivError).toBeTruthy();
    expect(result.hasMissingGreeks).toBe(true);
    expect(result.warnings.length).toBeGreaterThan(0);
    expect(result.legs[1].iv).not.toBeNull();
  });
});

describe('Validation', () => {
  it('rejects more than four legs', () => {
    expect(() =>
      analyseStrategy(
        baseInput({
          legs: [23000, 23500, 24000, 24500, 25000].map((strike) => ({
            side: 'BUY' as const,
            type: 'CE' as const,
            strike,
            lots: 1,
            ltp: 100,
          })),
        }),
      ),
    ).toThrow(/at most 4/);
  });

  it('rejects a zero or negative lot size', () => {
    expect(() =>
      analyseStrategy(
        baseInput({
          lotSize: 0,
          legs: [{ side: 'BUY', type: 'CE', strike: 24000, lots: 1, ltp: 200 }],
        }),
      ),
    ).toThrow(/Lot size/);
  });
});
