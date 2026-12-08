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
import type { Smile } from '@/lib/types';

/**
 * Volatility smile: solved IV per strike for calls and puts.
 * Null IVs (deep ITM legs with no time value) are left as gaps.
 */
export default function SmileChart({ smile }: { smile: Smile }) {
  const data = smile.points.map((point) => ({
    strike: point.strike,
    call: point.ce === null ? null : point.ce * 100,
    put: point.pe === null ? null : point.pe * 100,
  }));

  return (
    <div style={{ width: '100%', height: 340 }}>
      <ResponsiveContainer>
        <LineChart
          data={data}
          margin={{ top: 10, right: 18, left: 8, bottom: 4 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#24304d" />
          <XAxis
            dataKey="strike"
            tickFormatter={(value: number) => value.toLocaleString('en-IN')}
            stroke="#93a1bd"
            tick={{ fontSize: 11 }}
            minTickGap={24}
          />
          <YAxis
            tickFormatter={(value: number) => `${value.toFixed(0)}%`}
            stroke="#93a1bd"
            tick={{ fontSize: 11 }}
            width={48}
            domain={['auto', 'auto']}
          />
          <Tooltip
            formatter={(value: number | string, name: string) => [
              `${Number(value).toFixed(2)}%`,
              name,
            ]}
            labelFormatter={(label) =>
              `Strike ${Number(label).toLocaleString('en-IN')}`
            }
            contentStyle={{
              background: '#0d1424',
              border: '1px solid #24304d',
              borderRadius: 10,
              color: '#e8edf7',
            }}
          />
          <Legend />
          <ReferenceLine
            x={smile.spot}
            stroke="#ffc857"
            strokeDasharray="4 4"
            label={{
              value: 'Spot',
              fill: '#ffc857',
              fontSize: 11,
              position: 'insideTopRight',
            }}
          />
          <Line
            type="monotone"
            dataKey="call"
            name="Call IV"
            stroke="#5b8cff"
            strokeWidth={2.2}
            dot={false}
            connectNulls={false}
          />
          <Line
            type="monotone"
            dataKey="put"
            name="Put IV"
            stroke="#8b5cf6"
            strokeWidth={2.2}
            dot={false}
            connectNulls={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
