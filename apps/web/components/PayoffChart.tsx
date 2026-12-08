'use client';

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { StrategyResult } from '@/lib/types';
import { formatRupees } from '@/lib/format';

function compactMoney(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 100000) return `${sign}₹${(abs / 100000).toFixed(1)}L`;
  if (abs >= 1000) return `${sign}₹${Math.round(abs / 1000)}k`;
  return `${sign}₹${Math.round(abs)}`;
}

export default function PayoffChart({ result }: { result: StrategyResult }) {
  const data = result.payoff.map((point) => ({
    spot: Math.round(point.spot),
    expiry: point.expiryPnl,
    today: point.todayPnl,
  }));

  return (
    <div style={{ width: '100%', height: 380 }}>
      <ResponsiveContainer>
        <LineChart
          data={data}
          margin={{ top: 10, right: 18, left: 8, bottom: 4 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#24304d" />
          <XAxis
            dataKey="spot"
            tickFormatter={(value: number) => value.toLocaleString('en-IN')}
            stroke="#93a1bd"
            tick={{ fontSize: 11 }}
            minTickGap={28}
          />
          <YAxis
            tickFormatter={(value: number) => compactMoney(value)}
            stroke="#93a1bd"
            tick={{ fontSize: 11 }}
            width={58}
          />
          <Tooltip
            formatter={(value: number | string, name: string) => [
              formatRupees(Number(value)),
              name,
            ]}
            labelFormatter={(label) =>
              `Spot ${Number(label).toLocaleString('en-IN')}`
            }
            contentStyle={{
              background: '#0d1424',
              border: '1px solid #24304d',
              borderRadius: 10,
              color: '#e8edf7',
            }}
          />
          <Legend />
          <ReferenceLine y={0} stroke="#93a1bd" strokeDasharray="2 2" />
          {result.breakevens.map((breakeven) => (
            <ReferenceLine
              key={breakeven}
              x={Math.round(breakeven)}
              stroke="#ffc857"
              strokeDasharray="4 4"
            />
          ))}
          <Line
            type="linear"
            dataKey="expiry"
            name="At expiry"
            stroke="#5b8cff"
            strokeWidth={2.4}
            dot={false}
          />
          <Line
            type="linear"
            dataKey="today"
            name="Today (Black-Scholes)"
            stroke="#2fd18b"
            strokeWidth={2}
            strokeDasharray="6 4"
            dot={false}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
