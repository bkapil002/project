type BackgroundOrbsProps = {
  variant?: 'landing' | 'loading';
};

/**
 * The soft colour behind the glass. Purely decorative, so it is hidden from
 * assistive technology and never intercepts pointer events.
 */
export default function BackgroundOrbs({
  variant = 'landing',
}: BackgroundOrbsProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="absolute -left-32 -top-40 h-[34rem] w-[34rem] rounded-full bg-[#5B6CFF] opacity-25 blur-[120px]" />
      <div className="absolute -right-32 top-24 h-[30rem] w-[30rem] rounded-full bg-[#22D3EE] opacity-20 blur-[120px]" />
      {variant === 'landing' ? (
        <div className="absolute left-[28%] top-[62%] h-[32rem] w-[32rem] rounded-full bg-[#5B6CFF] opacity-20 blur-[120px]" />
      ) : null}
    </div>
  );
}
