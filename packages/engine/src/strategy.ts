import { blackScholesGreeks, blackScholesPrice } from './blackScholes';
import { impliedVolatility } from './impliedVolatility';
import { yearsToExpiry } from './time';
import {
  Greeks,
  LegInput,
  LegResult,
  Money,
  PayoffPoint,
  Side,
  StrategyInput,
  StrategyResult,
} from './types';

export const MAX_LEGS = 4;
const EPS = 1e-7;

function sideSign(side: Side): 1 | -1 {
  return side === 'BUY' ? 1 : -1;
}

function units(leg: LegInput, lotSize: number): number {
  return leg.lots * lotSize;
}

/** P&L of one leg at expiry, in rupees (premium included). */
export function legPnlAtExpiry(
  leg: LegInput,
  spot: number,
  lotSize: number,
): number {
  const intrinsic =
    leg.type === 'CE'
      ? Math.max(spot - leg.strike, 0)
      : Math.max(leg.strike - spot, 0);
  const perUnit =
    leg.side === 'BUY' ? intrinsic - leg.ltp : leg.ltp - intrinsic;
  return perUnit * units(leg, lotSize);
}

/** P&L of the whole strategy at expiry, in rupees. */
export function strategyPnlAtExpiry(
  legs: LegInput[],
  spot: number,
  lotSize: number,
): number {
  return legs.reduce((sum, leg) => sum + legPnlAtExpiry(leg, spot, lotSize), 0);
}

function validate(input: StrategyInput): void {
  if (!Number.isFinite(input.spot) || input.spot <= 0) {
    throw new Error('Spot price must be greater than zero');
  }
  if (!Number.isInteger(input.lotSize) || input.lotSize <= 0) {
    throw new Error('Lot size must be a positive integer');
  }
  if (!Number.isFinite(input.rate) || input.rate < 0) {
    throw new Error('Risk-free rate cannot be negative');
  }
  if (!Array.isArray(input.legs) || input.legs.length < 1) {
    throw new Error('A strategy needs at least one leg');
  }
  if (input.legs.length > MAX_LEGS) {
    throw new Error(`A strategy can have at most ${MAX_LEGS} legs`);
  }
  input.legs.forEach((leg, index) => {
    const label = `Leg ${index + 1}`;
    if (leg.side !== 'BUY' && leg.side !== 'SELL') {
      throw new Error(`${label}: side must be BUY or SELL`);
    }
    if (leg.type !== 'CE' && leg.type !== 'PE') {
      throw new Error(`${label}: type must be CE or PE`);
    }
    if (!Number.isFinite(leg.strike) || leg.strike <= 0) {
      throw new Error(`${label}: strike must be greater than zero`);
    }
    if (!Number.isInteger(leg.lots) || leg.lots <= 0) {
      throw new Error(`${label}: lots must be a positive integer`);
    }
    if (!Number.isFinite(leg.ltp) || leg.ltp < 0) {
      throw new Error(`${label}: LTP cannot be negative`);
    }
  });
}

function uniqueStrikes(legs: LegInput[]): number[] {
  return [...new Set(legs.map((leg) => leg.strike))].sort((a, b) => a - b);
}

function terminalCallSlope(legs: LegInput[], lotSize: number): number {
  // Beyond the highest strike every call is in the money and every put is
  // worthless, so only calls contribute to the slope at +infinity.
  return legs
    .filter((leg) => leg.type === 'CE')
    .reduce((sum, leg) => sum + sideSign(leg.side) * units(leg, lotSize), 0);
}

interface Extremes {
  maxProfit: number;
  /** Positive magnitude of the worst loss. */
  maxLoss: number;
}

function computeExtremes(legs: LegInput[], lotSize: number): Extremes {
  const strikes = uniqueStrikes(legs);
  const breakpoints = [0, ...strikes];
  const values = breakpoints.map((spot) =>
    strategyPnlAtExpiry(legs, spot, lotSize),
  );

  let max = Math.max(...values);
  let min = Math.min(...values);

  const slope = terminalCallSlope(legs, lotSize);
  if (slope > 0) max = Infinity;
  if (slope < 0) min = -Infinity;

  return {
    maxProfit: max === Infinity ? Infinity : Math.max(0, max),
    maxLoss: min === -Infinity ? Infinity : Math.max(0, -min),
  };
}

/**
 * Exact breakevens: the payoff is piecewise linear with corners at strikes,
 * so a root can only sit on a strike or inside one segment.
 */
function computeBreakevens(legs: LegInput[], lotSize: number): number[] {
  const strikes = uniqueStrikes(legs);
  const breakpoints = [0, ...strikes];
  const f = (spot: number) => strategyPnlAtExpiry(legs, spot, lotSize);
  const roots: number[] = [];

  const add = (value: number) => {
    if (!Number.isFinite(value) || value < -EPS) return;
    if (!roots.some((existing) => Math.abs(existing - value) < 1e-6)) {
      roots.push(value);
    }
  };

  for (let i = 0; i < breakpoints.length; i++) {
    const a = breakpoints[i];
    const fa = f(a);
    if (Math.abs(fa) < EPS) add(a);

    if (i === breakpoints.length - 1) continue;
    const b = breakpoints[i + 1];
    const fb = f(b);
    if (fa * fb < 0) {
      add(a - (fa * (b - a)) / (fb - fa));
    }
  }

  // Root beyond the highest strike: the payoff is a straight line of constant
  // slope there, so solve f(last) + slope * (x - last) = 0.
  const last = breakpoints[breakpoints.length - 1];
  const fl = f(last);
  const slope = terminalCallSlope(legs, lotSize);
  if (slope !== 0 && fl * slope < 0) {
    add(last - fl / slope);
  }

  return roots.sort((a, b) => a - b);
}

interface PayoffContext {
  legs: LegInput[];
  lotSize: number;
  spot: number;
  timeYears: number;
  rate: number;
  legResults: LegResult[];
  breakevens: number[];
}

function buildPayoff(context: PayoffContext): PayoffPoint[] {
  const { legs, lotSize, spot, timeYears, rate, legResults, breakevens } =
    context;
  const strikes = uniqueStrikes(legs);

  const low = Math.max(0, Math.min(spot * 0.6, Math.min(...strikes) * 0.9));
  const high = Math.max(spot * 1.5, Math.max(...strikes) * 1.1);
  const span = high - low || 1;

  const spots = new Set<number>();
  const samples = 160;
  for (let i = 0; i <= samples; i++) {
    spots.add(low + (span * i) / samples);
  }
  strikes.forEach((strike) => spots.add(strike));
  breakevens.forEach((breakeven) => spots.add(breakeven));
  spots.add(spot);

  return [...spots]
    .sort((a, b) => a - b)
    .map((sampleSpot) => {
      let todayPnl = 0;
      let hasAnyIv = false;
      for (const leg of legResults) {
        if (leg.iv === null) continue;
        hasAnyIv = true;
        const theoretical = blackScholesPrice({
          spot: sampleSpot,
          strike: leg.strike,
          timeYears,
          rate,
          vol: leg.iv,
          type: leg.type,
        });
        todayPnl +=
          sideSign(leg.side) * (theoretical - leg.ltp) * units(leg, lotSize);
      }

      return {
        spot: sampleSpot,
        expiryPnl: strategyPnlAtExpiry(legs, sampleSpot, lotSize),
        todayPnl: hasAnyIv ? todayPnl : null,
      };
    });
}

function money(value: number): Money {
  return Number.isFinite(value) ? value : 'Unlimited';
}

/**
 * Prices every leg, solves its IV, computes position Greeks, exact payoff
 * extremes and breakevens, and builds chart samples for expiry and today.
 */
export function analyseStrategy(input: StrategyInput): StrategyResult {
  validate(input);
  const timeYears = yearsToExpiry(input.snapshotTime, input.expiry);

  const warnings: string[] = [];
  const legs: LegResult[] = input.legs.map((leg, index) => {
    const solved = impliedVolatility(
      leg.ltp,
      input.spot,
      leg.strike,
      timeYears,
      input.rate,
      leg.type,
    );

    if (solved.iv === null) {
      warnings.push(
        `Leg ${index + 1} (${leg.side} ${leg.strike} ${leg.type}): ${
          solved.reason ?? 'no implied volatility'
        }`,
      );
      return {
        ...leg,
        iv: null,
        ivError: solved.reason ?? 'No implied volatility',
        unitGreeks: null,
        positionGreeks: null,
      };
    }

    const unitGreeks = blackScholesGreeks({
      spot: input.spot,
      strike: leg.strike,
      timeYears,
      rate: input.rate,
      vol: solved.iv,
      type: leg.type,
    });
    const sign = sideSign(leg.side);
    const size = units(leg, input.lotSize);

    return {
      ...leg,
      iv: solved.iv,
      unitGreeks,
      positionGreeks: {
        delta: sign * unitGreeks.delta * size,
        gamma: sign * unitGreeks.gamma * size,
        theta: sign * unitGreeks.theta * size,
        vega: sign * unitGreeks.vega * size,
      },
    };
  });

  const hasMissingGreeks = legs.some((leg) => leg.positionGreeks === null);

  const netGreeks: Greeks = legs.reduce<Greeks>(
    (net, leg) => {
      if (!leg.positionGreeks) return net;
      return {
        delta: net.delta + leg.positionGreeks.delta,
        gamma: net.gamma + leg.positionGreeks.gamma,
        theta: net.theta + leg.positionGreeks.theta,
        vega: net.vega + leg.positionGreeks.vega,
      };
    },
    { delta: 0, gamma: 0, theta: 0, vega: 0 },
  );

  const netPremium = input.legs.reduce(
    (sum, leg) =>
      sum + sideSign(leg.side) * leg.ltp * units(leg, input.lotSize),
    0,
  );

  const extremes = computeExtremes(input.legs, input.lotSize);
  const breakevens = computeBreakevens(input.legs, input.lotSize);
  const payoff = buildPayoff({
    legs: input.legs,
    lotSize: input.lotSize,
    spot: input.spot,
    timeYears,
    rate: input.rate,
    legResults: legs,
    breakevens,
  });

  return {
    input,
    timeToExpiryYears: timeYears,
    legs,
    netPremium,
    netGreeks,
    hasMissingGreeks,
    maxProfit: money(extremes.maxProfit),
    maxLoss: money(extremes.maxLoss),
    breakevens,
    payoff,
    warnings,
  };
}
