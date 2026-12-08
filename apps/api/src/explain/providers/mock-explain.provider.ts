import {
  describeDirection,
  ExplainService,
  ExplainOutput,
  formatRupees,
} from '../explain.service';
import { ExplainPayload } from '../prompt';

/**
 * Deterministic, offline explanation used when no API key is configured.
 * It derives its sentences only from the result object it is handed.
 */
export class MockExplainService extends ExplainService {
  async explain(payload: ExplainPayload): Promise<ExplainOutput> {
    const { name, result } = payload;
    const legText = result.legs
      .map(
        (leg) =>
          `${leg.side} ${leg.lots} lot(s) of ${leg.strike} ${leg.type} at ₹${leg.ltp}`,
      )
      .join(', ');

    const premium =
      result.netPremium >= 0
        ? `a net debit of ${formatRupees(result.netPremium)} (the trader pays)`
        : `a net credit of ${formatRupees(Math.abs(result.netPremium))} (the trader receives)`;

    const breakevens =
      result.breakevens.length > 0
        ? result.breakevens.map((value) => Math.round(value)).join(' and ')
        : 'none';

    const theta = result.netGreeks.theta;
    const timeSentence =
      theta >= 0
        ? `Time decay works in the position's favour: theta is about ${formatRupees(theta)} per calendar day.`
        : `Time decay works against the position: theta is about ${formatRupees(theta)} per calendar day.`;

    const vega = result.netGreeks.vega;
    const volSentence =
      vega >= 0
        ? `The position gains from rising implied volatility: vega is about ${formatRupees(vega)} per IV point.`
        : `The position loses from rising implied volatility: vega is about ${formatRupees(vega)} per IV point.`;

    const explanation =
      `${name || 'This strategy'} has ${result.legs.length} leg(s): ${legText}. ` +
      `It is ${premium} and is ${describeDirection(result)}.\n\n` +
      `Best case: ${formatRupees(result.maxProfit)}. Worst case: a loss of ${formatRupees(result.maxLoss)}. ` +
      `The strategy breaks even at index levels of ${breakevens}.\n\n` +
      `${timeSentence} ${volSentence} ` +
      `This is a mechanical description, not investment advice.`;

    return { provider: 'mock', explanation };
  }
}
