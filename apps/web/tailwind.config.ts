import type { Config } from 'tailwindcss';
import defaultTheme from 'tailwindcss/defaultTheme';

const config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        optionlens: {
          bg: '#0B1220',
          surface: '#0F1729',
          text: '#E6EBF5',
          muted: '#9AA6C0',
          indigo: '#5B6CFF',
          indigoStrong: '#4353E8',
          indigoButton: '#4F5FF5',
          cyan: '#22D3EE',
          profit: '#16C784',
          loss: '#F6465D',
          breakeven: '#F5B942',
          glass: 'rgba(255, 255, 255, 0.06)',
          glassBorder: 'rgba(255, 255, 255, 0.14)',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'Inter', ...defaultTheme.fontFamily.sans],
        mono: [
          'var(--font-jetbrains)',
          'JetBrains Mono',
          ...defaultTheme.fontFamily.mono,
        ],
      },
      boxShadow: {
        glass:
          '0 12px 40px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.12)',
        primary: '0 12px 32px rgba(67, 83, 232, 0.36)',
      },
      backgroundImage: {
        'primary-button': 'linear-gradient(135deg, #4353E8 0%, #4F5FF5 100%)',
        'logo-gradient': 'linear-gradient(135deg, #5B6CFF 0%, #22D3EE 100%)',
        'progress-gradient': 'linear-gradient(90deg, #5B6CFF 0%, #22D3EE 100%)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'spin-slow': {
          to: { transform: 'rotate(360deg)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
      },
      animation: {
        float: 'float 5.5s ease-in-out infinite',
        'spin-slow': 'spin-slow 2.6s linear infinite',
        shimmer: 'shimmer 1.6s linear infinite',
      },
    },
  },
  plugins: [],
} satisfies Config;

export default config;
