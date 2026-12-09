import Link from 'next/link';
import BackgroundOrbs from '@/components/marketing/BackgroundOrbs';
import { LogoMark } from '@/components/marketing/Logo';
import { CheckIcon } from '@/components/marketing/icons';

export type LoadingStepStatus = 'done' | 'active' | 'pending';

export type LoadingStep = {
  label: string;
  detail?: string;
  status: LoadingStepStatus;
};

const defaultSteps: LoadingStep[] = [
  { label: 'Reading your option chain', status: 'done' },
  { label: 'Checking snapshot time and expiry', status: 'done' },
  {
    label: 'Solving implied volatility',
    detail: 'leg 3 of 4',
    status: 'active',
  },
  { label: 'Computing Greeks', status: 'pending' },
  { label: 'Drawing payoff and today curves', status: 'pending' },
];

type LoadingCardProps = {
  title?: string;
  subtitle?: string;
  progress?: number;
  steps?: LoadingStep[];
  cancelHref?: string;
  /** Cover the whole viewport, including any app chrome. */
  overlay?: boolean;
  className?: string;
};

function StepMarker({ status }: { status: LoadingStepStatus }) {
  if (status === 'done') {
    return (
      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-optionlens-cyan/[0.12] text-optionlens-cyan ring-1 ring-inset ring-optionlens-cyan/25">
        <CheckIcon className="h-3 w-3" />
      </span>
    );
  }

  if (status === 'active') {
    return (
      <span
        className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-white/[0.14] border-t-optionlens-cyan motion-reduce:animate-none"
        aria-hidden="true"
      />
    );
  }

  return (
    <span
      className="h-5 w-5 shrink-0 rounded-full border border-white/[0.16]"
      aria-hidden="true"
    />
  );
}

export default function LoadingCard({
  title = 'Crunching your strategy',
  subtitle = 'Solving implied volatility and Greeks for each leg.',
  progress = 68,
  steps = defaultSteps,
  cancelHref = '/app/builder',
  overlay = false,
  className = '',
}: LoadingCardProps) {
  const safeProgress = Math.min(100, Math.max(0, Math.round(progress)));
  const activeStep = steps.find((step) => step.status === 'active');

  return (
    <section
      className={`marketing isolate flex min-h-screen items-center justify-center overflow-hidden bg-optionlens-bg px-5 py-12 font-sans text-optionlens-text ${
        overlay ? 'fixed inset-0 z-50 overflow-y-auto' : 'relative'
      } ${className}`}
      aria-labelledby="engine-loading-title"
    >
      <BackgroundOrbs variant="loading" />

      <div className="relative w-full max-w-[440px] rounded-[26px] border border-white/[0.14] bg-white/[0.06] p-6 shadow-glass backdrop-blur-[18px] sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="relative grid h-[74px] w-[74px] place-items-center">
            <span
              aria-hidden="true"
              className="absolute inset-0 animate-spin-slow rounded-full bg-[conic-gradient(from_0deg,#5B6CFF,#22D3EE,#5B6CFF)] opacity-95 motion-reduce:animate-none"
            />
            <span
              aria-hidden="true"
              className="absolute inset-[3px] rounded-full bg-[#0B1220]"
            />
            <LogoMark className="relative h-12 w-12 rounded-[14px]" />
          </div>

          <h1
            id="engine-loading-title"
            className="mt-6 text-[1.6rem] font-bold tracking-[-0.035em] text-optionlens-text"
          >
            {title}
          </h1>
          <p className="mt-2 max-w-[33ch] text-sm leading-6 text-optionlens-muted">
            {subtitle}
          </p>
        </div>

        <div className="mt-7">
          <div className="flex items-center justify-between text-[11px] font-medium text-optionlens-muted">
            <span>Calculating</span>
            <span className="font-mono text-optionlens-text">
              {safeProgress}%
            </span>
          </div>
          <div
            className="mt-2 h-2 overflow-hidden rounded-full bg-white/[0.08]"
            role="progressbar"
            aria-label="Strategy calculation progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={safeProgress}
          >
            <div
              className="h-full rounded-full bg-progress-gradient transition-[width] duration-700 ease-out"
              style={{ width: `${safeProgress}%` }}
            />
          </div>
        </div>

        <ol className="mt-5 space-y-1" aria-label="Calculation steps">
          {steps.map((step) => {
            const isActive = step.status === 'active';
            return (
              <li
                key={step.label}
                className={`flex items-start gap-3 rounded-xl px-2.5 py-2.5 ${
                  isActive
                    ? 'bg-optionlens-indigo/[0.08] ring-1 ring-inset ring-optionlens-cyan/15'
                    : ''
                }`}
                aria-current={isActive ? 'step' : undefined}
              >
                <StepMarker status={step.status} />
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-[13px] leading-5 ${
                      step.status === 'pending'
                        ? 'text-optionlens-muted'
                        : 'text-optionlens-text'
                    }`}
                  >
                    <span className="sr-only">
                      {step.status === 'done'
                        ? 'Done: '
                        : step.status === 'active'
                          ? 'In progress: '
                          : 'Pending: '}
                    </span>
                    {step.label}
                  </p>
                  {step.detail ? (
                    <p className="mt-0.5 font-mono text-[10.5px] text-optionlens-cyan">
                      {step.detail}
                    </p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>

        <p className="sr-only" role="status" aria-live="polite">
          {activeStep
            ? `${activeStep.label}${activeStep.detail ? `, ${activeStep.detail}` : ''}. ${safeProgress}% complete.`
            : `${safeProgress}% complete.`}
        </p>

        <div className="mt-5 text-center">
          <Link
            href={cancelHref}
            className="rounded text-[13px] font-medium text-optionlens-muted underline-offset-4 transition hover:text-optionlens-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-optionlens-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-optionlens-bg"
          >
            Cancel
          </Link>
        </div>
      </div>
    </section>
  );
}
