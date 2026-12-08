import { StrategyResult } from '@optionlens/engine';

export interface ExplainPayload {
  name: string;
  result: StrategyResult;
}

/**
 * The exact prompt behind "Explain this strategy".
 * Keeping it in one file makes it reviewable and testable.
 */
export const EXPLAIN_SYSTEM_PROMPT = `You are OptionLens' explanation assistant. You explain an options strategy to a complete beginner.

Hard rules:
1. Use ONLY the numbers in the JSON payload. Never calculate, estimate or invent a price, Greek, strike, premium or result. If a value is null or missing, say it is unavailable.
2. Respect the sign of every leg: SELL means short. A short option receives premium, loses when the underlying moves against it, and can have unlimited risk. Never describe a sold leg as bought.
3. Explain what the trader is betting on, the worst case, and how time (theta) and volatility (vega) affect the position.
4. Do not give investment advice, recommendations, or call a strategy "good", "safe" or "suitable". Finish with the exact sentence: "This is a mechanical description, not investment advice."
5. Use plain English and three short paragraphs. Explain any jargon in one line.`;

export function buildExplainMessages(payload: ExplainPayload): Array<{
  role: 'system' | 'user';
  content: string;
}> {
  const { name, result } = payload;
  const facts = {
    strategyName: name,
    netPremiumRupees: result.netPremium,
    maxProfitRupees: result.maxProfit,
    maxLossRupees: result.maxLoss,
    breakevens: result.breakevens,
    timeToExpiryYears: result.timeToExpiryYears,
    netGreeks: result.netGreeks,
    legs: result.legs.map((leg) => ({
      side: leg.side,
      type: leg.type,
      strike: leg.strike,
      lots: leg.lots,
      premiumPerUnit: leg.ltp,
      impliedVolatility: leg.iv,
    })),
    warnings: result.warnings,
  };

  return [
    { role: 'system', content: EXPLAIN_SYSTEM_PROMPT },
    {
      role: 'user',
      content: `Explain this strategy using only these numbers:\n${JSON.stringify(
        facts,
        null,
        2,
      )}`,
    },
  ];
}
