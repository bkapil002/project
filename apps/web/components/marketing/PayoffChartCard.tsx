import Link from 'next/link';
import { SparkIcon } from '@/components/marketing/icons';

const glassCard =
  'rounded-[26px] border border-white/[0.14] bg-white/[0.06] shadow-glass backdrop-blur-[18px]';

const numberClass = 'font-mono tracking-[-0.02em]';

export default function PayoffChartCard({
  className = '',
}: {
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <article
        className={`${glassCard} relative p-4 sm:p-5 lg:p-6`}
        aria-labelledby="payoff-card-title"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-white/[0.1] bg-white/[0.05] px-2.5 py-1 text-[11px] font-medium text-optionlens-muted">
                Iron condor
              </span>
              <span className="text-[11px] text-optionlens-muted/80">
                Sample strategy
              </span>
            </div>
            <h2
              id="payoff-card-title"
              className="mt-2 text-[1.02rem] font-semibold tracking-[-0.02em] text-optionlens-text"
            >
              NIFTY ·{' '}
              <span className="font-mono text-[0.94rem]">1 lot (75)</span>
            </h2>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-optionlens-cyan/25 bg-optionlens-cyan/[0.08] px-2.5 py-1 font-mono text-[10px] font-medium text-optionlens-cyan">
            <span className="h-1.5 w-1.5 rounded-full bg-optionlens-cyan" />
            Spot 24,200
          </span>
        </div>

        <div className="mt-4 rounded-[18px] border border-white/[0.07] bg-[#0B1220]/30 p-1.5 sm:p-2">
          <svg
            viewBox="0 0 520 292"
            className="block h-auto w-full"
            role="img"
            aria-labelledby="payoff-chart-title payoff-chart-desc"
          >
            <title id="payoff-chart-title">
              Iron condor payoff chart at expiry and today
            </title>
            <desc id="payoff-chart-desc">
              At expiry the position earns a maximum of plus 4,500 rupees
              between 24,000 and 24,400, and loses a maximum of 10,500 rupees
              below 23,800 or above 24,600. Breakevens are 23,940 and 24,460.
              The spot is 24,200.
            </desc>

            <line
              x1="30"
              y1="88"
              x2="490"
              y2="88"
              stroke="rgba(255,255,255,0.07)"
              strokeWidth="1"
            />
            <line
              x1="30"
              y1="140"
              x2="490"
              y2="140"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1"
            />
            <line
              x1="30"
              y1="261"
              x2="490"
              y2="261"
              stroke="rgba(255,255,255,0.07)"
              strokeWidth="1"
            />

            <path
              d="M30 140 L30 261 L92.7 261 L151.3 140 Z"
              fill="#F6465D"
              fillOpacity="0.16"
            />
            <path
              d="M368.7 140 L427.3 261 L490 261 L490 140 Z"
              fill="#F6465D"
              fillOpacity="0.16"
            />
            <path
              d="M151.3 140 L176.4 88 L343.6 88 L368.7 140 Z"
              fill="#16C784"
              fillOpacity="0.16"
            />

            <line
              x1="260"
              y1="40"
              x2="260"
              y2="261"
              stroke="#5B6CFF"
              strokeWidth="1.4"
              strokeDasharray="4 5"
              opacity="0.9"
            />
            <text
              x="260"
              y="31"
              textAnchor="middle"
              className="fill-optionlens-indigo font-mono text-[9px]"
            >
              SPOT 24,200
            </text>

            <path
              d="M30 248 C62 248 78 242 98 218 C126 184 143 162 160 140 C180 114 193 99 220 94 C245 90 285 90 310 94 C337 99 350 114 370 140 C387 162 404 184 432 218 C452 242 468 248 490 248"
              fill="none"
              stroke="#22D3EE"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="6 4"
              opacity="0.9"
            />

            <path
              d="M30 261 L92.7 261 L176.4 88 L343.6 88 L427.3 261 L490 261"
              fill="none"
              stroke="#F4F7FF"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            <circle
              cx="151.3"
              cy="140"
              r="5"
              fill="#F5B942"
              stroke="#0B1220"
              strokeWidth="2"
            />
            <circle
              cx="368.7"
              cy="140"
              r="5"
              fill="#F5B942"
              stroke="#0B1220"
              strokeWidth="2"
            />
            <text
              x="151.3"
              y="128"
              textAnchor="middle"
              className="fill-optionlens-breakeven font-mono text-[8.5px]"
            >
              23,940
            </text>
            <text
              x="368.7"
              y="128"
              textAnchor="middle"
              className="fill-optionlens-breakeven font-mono text-[8.5px]"
            >
              24,460
            </text>

            <text
              x="92.7"
              y="282"
              textAnchor="middle"
              className="fill-optionlens-muted font-mono text-[9px]"
            >
              23,800
            </text>
            <text
              x="260"
              y="282"
              textAnchor="middle"
              className="fill-optionlens-muted font-mono text-[9px]"
            >
              24,200
            </text>
            <text
              x="427.3"
              y="282"
              textAnchor="middle"
              className="fill-optionlens-muted font-mono text-[9px]"
            >
              24,600
            </text>
          </svg>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[10.5px] text-optionlens-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded-full bg-[#F4F7FF]" />
            At expiry
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 border-t border-dashed border-optionlens-cyan" />
            Today
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-optionlens-breakeven" />
            Breakeven
          </span>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-[14px] border border-white/[0.08] bg-[#0B1220]/35 px-2.5 py-2.5 sm:px-3">
            <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-optionlens-muted">
              Max profit
            </p>
            <p
              className={`${numberClass} mt-1 text-[12px] font-semibold text-optionlens-profit sm:text-[13px]`}
            >
              +₹4,500
            </p>
          </div>
          <div className="rounded-[14px] border border-white/[0.08] bg-[#0B1220]/35 px-2.5 py-2.5 sm:px-3">
            <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-optionlens-muted">
              Max loss
            </p>
            <p
              className={`${numberClass} mt-1 text-[12px] font-semibold text-optionlens-loss sm:text-[13px]`}
            >
              −₹10,500
            </p>
          </div>
          <div className="rounded-[14px] border border-white/[0.08] bg-[#0B1220]/35 px-2.5 py-2.5 sm:px-3">
            <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-optionlens-muted">
              Breakevens
            </p>
            <p
              className={`${numberClass} mt-1 text-[11px] font-semibold leading-4 text-optionlens-breakeven sm:text-[12px]`}
            >
              23,940 · 24,460
            </p>
          </div>
        </div>
      </article>

      <Link
        href="/login"
        className="absolute -bottom-5 -left-3 z-10 inline-flex animate-float items-center gap-2 rounded-2xl border border-white/[0.16] bg-[#141D33]/90 px-3.5 py-2.5 text-xs font-medium text-optionlens-text shadow-glass backdrop-blur-[18px] transition hover:border-white/[0.26] hover:bg-[#18223B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-optionlens-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-optionlens-bg motion-reduce:animate-none"
      >
        <span className="grid h-6 w-6 place-items-center rounded-full bg-optionlens-indigo/15 text-optionlens-cyan">
          <SparkIcon className="h-3.5 w-3.5" />
        </span>
        Explain this strategy
      </Link>
    </div>
  );
}
