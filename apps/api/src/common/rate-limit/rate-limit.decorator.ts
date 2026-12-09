import { SetMetadata } from '@nestjs/common';

export interface RateLimitOptions {
  /** Maximum number of requests allowed per client inside the window. */
  limit: number;
  /** Window length in milliseconds. */
  windowMs: number;
}

export const RATE_LIMIT_KEY = 'optionlens:rate-limit';
export const SKIP_RATE_LIMIT_KEY = 'optionlens:skip-rate-limit';

/**
 * Overrides the global rate limit for a single route.
 *
 *   @RateLimit({ limit: 8, windowMs: 60_000 })
 */
export const RateLimit = (options: RateLimitOptions) =>
  SetMetadata(RATE_LIMIT_KEY, options);

/** Exempts a route from rate limiting (used for the health probe). */
export const SkipRateLimit = () => SetMetadata(SKIP_RATE_LIMIT_KEY, true);
