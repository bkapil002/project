import { blackScholesPrice, d1d2 } from './blackScholes';
import { OptionType } from './types';

export interface IvResult {
  iv: number | null;
  reason?: string;
}

const MIN_VOL = 1e-6;
const MAX_VOL = 5;

/**
 * No-arbitrage lower bound for a European option (continuous discounting).
 * Used to reject market prices that cannot be produced by any positive vol.
 */
function lowerBound(
  type: OptionType,
  spot: number,
  strike: number,
  timeYears: number,
  rate: number,
): number {
  const discountedStrike = strike * Math.exp(-rate * timeYears);
  return type === 'CE'
    ? Math.max(spot - discountedStrike, 0)
    : Math.max(discountedStrike - spot, 0);
}

function priceAtVol(
  marketPrice: number,
  spot: number,
  strike: number,
  timeYears: number,
  rate: number,
  type: OptionType,
): (vol: number) => number {
  return (vol: number) =>
    blackScholesPrice({ spot, strike, timeYears, rate, vol, type }) -
    marketPrice;
}

function bisect(
  f: (vol: number) => number,
  lo: number,
  hi: number,
): number | null {
  let flo = f(lo);
  const fhi = f(hi);
  if (flo === 0) return lo;
  if (fhi === 0) return hi;
  if (flo * fhi > 0) return null;

  let left = lo;
  let right = hi;
  for (let i = 0; i < 200; i++) {
    const mid = (left + right) / 2;
    const fmid = f(mid);
    if (Math.abs(fmid) < 1e-10) return mid;
    if (flo * fmid <= 0) {
      right = mid;
    } else {
      left = mid;
      flo = fmid;
    }
    if (right - left < 1e-10) return (left + right) / 2;
  }
  return (left + right) / 2;
}

/**
 * Solves implied volatility from a market premium.
 *
 * Strategy: Newton-Raphson with an analytic vega, falling back to bisection
 * on [1e-6, 5] when Newton stalls or leaves the bracket. Returns null (rather
 * than NaN/Infinity or throwing) when no positive IV can reproduce the price.
 */
export function impliedVolatility(
  marketPrice: number,
  spot: number,
  strike: number,
  timeYears: number,
  rate: number,
  type: OptionType,
): IvResult {
  if (!Number.isFinite(marketPrice) || marketPrice <= 0) {
    return { iv: null, reason: 'LTP must be positive to imply a volatility' };
  }
  if (timeYears <= 0) {
    return { iv: null, reason: 'Option has no time to expiry' };
  }

  const lower = lowerBound(type, spot, strike, timeYears, rate);
  // Allow a tiny tolerance for CSV rounding.
  if (marketPrice < lower - 1e-8) {
    return {
      iv: null,
      reason: 'Price is below the no-arbitrage intrinsic value',
    };
  }
  if (marketPrice <= lower) {
    return { iv: MIN_VOL, reason: undefined };
  }

  const upper = type === 'CE' ? spot : strike * Math.exp(-rate * timeYears);
  if (marketPrice >= upper - 1e-10) {
    return { iv: null, reason: 'Price is above the no-arbitrage upper bound' };
  }

  const f = priceAtVol(marketPrice, spot, strike, timeYears, rate, type);

  // Brenner-Subrahmanyam approximation is a good starting point for ATM.
  let vol = Math.min(
    Math.max(
      (Math.sqrt(2 * Math.PI) / Math.sqrt(timeYears)) * (marketPrice / spot),
      0.05,
    ),
    2,
  );

  for (let i = 0; i < 80; i++) {
    const diff = f(vol);
    if (Math.abs(diff) < 1e-9) return { iv: vol };

    // Analytic vega w.r.t. volatility (per 1.0, not per point).
    const { d1 } = d1d2({ spot, strike, timeYears, rate, vol, type });
    const pdf = Math.exp(-0.5 * d1 * d1) / Math.sqrt(2 * Math.PI);
    const vega = spot * pdf * Math.sqrt(timeYears);

    if (!Number.isFinite(vega) || vega < 1e-10) break;

    const next = vol - diff / vega;
    if (!Number.isFinite(next)) break;
    const clamped = Math.min(Math.max(next, MIN_VOL), MAX_VOL);
    if (Math.abs(clamped - vol) < 1e-10) return { iv: clamped };
    vol = clamped;
  }

  const bisected = bisect(f, MIN_VOL, MAX_VOL);
  if (bisected === null) {
    return { iv: null, reason: 'IV solver did not converge' };
  }
  return { iv: bisected };
}
