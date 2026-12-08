import { normalCdf, normalPdf } from './math';
import { Greeks, OptionType } from './types';

export interface BlackScholesInput {
  spot: number;
  strike: number;
  /** Time to expiry in years. */
  timeYears: number;
  /** Continuously compounded risk-free rate. */
  rate: number;
  /** Volatility as a decimal, e.g. 0.18 for 18%. */
  vol: number;
  type: OptionType;
}

export interface D1D2 {
  d1: number;
  d2: number;
}

/** d1 and d2 from the Black-Scholes formula. */
export function d1d2(input: BlackScholesInput): D1D2 {
  const { spot, strike, timeYears, rate, vol } = input;
  const sqrtT = Math.sqrt(timeYears);
  const d1 =
    (Math.log(spot / strike) + (rate + 0.5 * vol * vol) * timeYears) /
    (vol * sqrtT);
  return { d1, d2: d1 - vol * sqrtT };
}

/** Undiscounted intrinsic value of an option. */
export function intrinsicValue(
  type: OptionType,
  spot: number,
  strike: number,
): number {
  return type === 'CE'
    ? Math.max(spot - strike, 0)
    : Math.max(strike - spot, 0);
}

/**
 * Black-Scholes price of a European option, no dividends.
 * Returns intrinsic value when time or volatility is non-positive.
 */
export function blackScholesPrice(input: BlackScholesInput): number {
  const { spot, strike, timeYears, rate, vol, type } = input;
  if (timeYears <= 0 || vol <= 0) {
    return intrinsicValue(type, spot, strike);
  }
  const { d1, d2 } = d1d2(input);
  const discount = Math.exp(-rate * timeYears);
  if (type === 'CE') {
    return spot * normalCdf(d1) - strike * discount * normalCdf(d2);
  }
  return strike * discount * normalCdf(-d2) - spot * normalCdf(-d1);
}

/**
 * Long-convention Greeks per unit.
 * `theta` is per calendar day and `vega` is per 1 percentage point of IV,
 * i.e. the units a trader expects to see on a screen.
 */
export function blackScholesGreeks(input: BlackScholesInput): Greeks {
  const { spot, strike, timeYears, rate, vol, type } = input;
  if (timeYears <= 0 || vol <= 0) {
    const delta =
      type === 'CE' ? (spot > strike ? 1 : 0) : spot < strike ? -1 : 0;
    return { delta, gamma: 0, theta: 0, vega: 0 };
  }

  const { d1, d2 } = d1d2(input);
  const sqrtT = Math.sqrt(timeYears);
  const discount = Math.exp(-rate * timeYears);
  const pdf = normalPdf(d1);

  const delta = type === 'CE' ? normalCdf(d1) : normalCdf(d1) - 1;
  const gamma = pdf / (spot * vol * sqrtT);
  const vegaPerVolPoint = (spot * pdf * sqrtT) / 100;

  const thetaPerYear =
    type === 'CE'
      ? -(spot * pdf * vol) / (2 * sqrtT) -
        rate * strike * discount * normalCdf(d2)
      : -(spot * pdf * vol) / (2 * sqrtT) +
        rate * strike * discount * normalCdf(-d2);

  return {
    delta,
    gamma,
    theta: thetaPerYear / 365,
    vega: vegaPerVolPoint,
  };
}
