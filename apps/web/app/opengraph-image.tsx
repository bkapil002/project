import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'OptionLens options strategy analyser';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        alignItems: 'flex-start',
        background: 'linear-gradient(135deg, #08111f 0%, #102a43 100%)',
        color: '#f8fafc',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        justifyContent: 'center',
        padding: '76px',
        width: '100%',
      }}
    >
      <div style={{ color: '#5eead4', display: 'flex', fontSize: 30 }}>
        OPTIONLENS - NIFTY / BANKNIFTY
      </div>
      <div
        style={{
          display: 'flex',
          fontSize: 76,
          fontWeight: 700,
          letterSpacing: '-3px',
          lineHeight: 1.05,
          marginTop: 24,
        }}
      >
        See the payoff before you place the trade.
      </div>
      <div
        style={{
          color: '#cbd5e1',
          display: 'flex',
          fontSize: 32,
          marginTop: 32,
        }}
      >
        Exact payoff - Breakevens - Implied volatility - Greeks
      </div>
    </div>,
    size,
  );
}
