import BackgroundOrbs from '@/components/marketing/BackgroundOrbs';

const glassCard =
  'rounded-[22px] border border-white/[0.14] bg-white/[0.06] shadow-glass backdrop-blur-[18px]';

function Bar({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`ol-skeleton block rounded-full ${className}`}
    />
  );
}

function ResultsContent() {
  return (
    <div className="mx-auto w-full max-w-[1140px] px-5 sm:px-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="w-full max-w-[520px] space-y-3">
          <Bar className="h-8 w-3/4" />
          <Bar className="h-4 w-full" />
          <Bar className="h-3 w-2/3" />
        </div>
        <div className="flex shrink-0 gap-3">
          <Bar className="h-10 w-28" />
          <Bar className="h-10 w-28" />
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className={`${glassCard} p-5`}>
            <Bar className="h-3 w-24" />
            <Bar className="mt-4 h-7 w-32 max-w-full" />
            <Bar className="mt-3 h-3 w-20" />
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <div className={`${glassCard} flex min-h-[360px] flex-col p-5 sm:p-6`}>
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2.5">
              <Bar className="h-4 w-40" />
              <Bar className="h-3 w-28" />
            </div>
            <Bar className="h-8 w-28" />
          </div>

          <div className="flex flex-1 flex-col items-center justify-center py-10">
            <div className="flex h-24 items-end gap-2.5" aria-hidden="true">
              {[34, 52, 70, 88, 76, 58, 42, 30].map((height, index) => (
                <span
                  key={index}
                  className="ol-skeleton block w-3 rounded-[4px] sm:w-4"
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
            <p className="mt-7 font-mono text-xs text-optionlens-muted">
              Building payoff curve…
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-white/[0.07] pt-4">
            <Bar className="h-3 w-24" />
            <Bar className="h-3 w-16" />
          </div>
        </div>

        <div className={`${glassCard} p-5 sm:p-6`}>
          <div className="space-y-2.5">
            <Bar className="h-4 w-32" />
            <Bar className="h-3 w-44 max-w-full" />
          </div>
          <div className="mt-5">
            {[0, 1, 2, 3].map((index) => (
              <div
                key={index}
                className="flex items-center justify-between gap-4 border-b border-white/[0.07] py-3.5 last:border-b-0"
              >
                <Bar className="h-3 w-24" />
                <Bar className="h-4 w-20" />
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-[14px] border border-white/[0.07] bg-[#0B1220]/25 p-3">
            <Bar className="h-3 w-full" />
            <Bar className="mt-2 h-3 w-4/5" />
          </div>
        </div>
      </div>

      <div className={`${glassCard} mt-5 p-5 sm:p-6`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2.5">
            <Bar className="h-4 w-36" />
            <Bar className="h-3 w-52 max-w-full" />
          </div>
          <Bar className="h-9 w-32" />
        </div>

        <div className="mt-6 overflow-hidden">
          <div className="grid grid-cols-[1.5fr_repeat(4,0.8fr)] gap-4 border-b border-white/[0.08] pb-3">
            <Bar className="h-3 w-20" />
            <Bar className="h-3 w-12 justify-self-end" />
            <Bar className="h-3 w-12 justify-self-end" />
            <Bar className="h-3 w-12 justify-self-end" />
            <Bar className="h-3 w-12 justify-self-end" />
          </div>
          {[0, 1, 2, 3].map((index) => (
            <div
              key={index}
              className="grid grid-cols-[1.5fr_repeat(4,0.8fr)] items-center gap-4 border-b border-white/[0.06] py-4 last:border-b-0"
            >
              <div className="flex items-center gap-3">
                <Bar className="h-6 w-6 shrink-0" />
                <Bar className="h-3 w-24 max-w-full" />
              </div>
              <Bar className="h-3 w-12 justify-self-end" />
              <Bar className="h-3 w-14 justify-self-end" />
              <Bar className="h-3 w-12 justify-self-end" />
              <Bar className="h-3 w-14 justify-self-end" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

type ResultsSkeletonProps = {
  standalone?: boolean;
  className?: string;
};

export default function ResultsSkeleton({
  standalone = false,
  className = '',
}: ResultsSkeletonProps) {
  if (standalone) {
    return (
      <div
        className={`marketing relative isolate min-h-screen overflow-hidden bg-optionlens-bg py-10 font-sans text-optionlens-text sm:py-14 ${className}`}
        role="status"
        aria-live="polite"
        aria-busy="true"
      >
        <BackgroundOrbs variant="loading" />
        <span className="sr-only">
          Loading results. Building the payoff curve.
        </span>
        <div className="relative">
          <ResultsContent />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative ${className}`}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className="sr-only">
        Loading results. Building the payoff curve.
      </span>
      <ResultsContent />
    </div>
  );
}
