import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { Request, Response } from 'express';
import {
  RATE_LIMIT_KEY,
  RateLimitOptions,
  SKIP_RATE_LIMIT_KEY,
} from './rate-limit.decorator';

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

/**
 * Small in-memory fixed-window rate limiter.
 *
 * Registered as a global guard *before* the JWT guard so it also protects the
 * public login/signup routes (the usual target for credential stuffing). Keys
 * are per handler + client IP, so one noisy route cannot drain another route's
 * budget, and path parameters cannot be used to bypass the limit.
 *
 * This is intentionally dependency-free. It is per-process, which is perfect
 * for a single demo instance; a multi-instance deployment would move the same
 * policy to Redis or an API gateway.
 */
@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly logger = new Logger(RateLimitGuard.name);
  private readonly hits = new Map<string, RateLimitEntry>();
  private readonly defaultLimit: number;
  private readonly defaultWindowMs: number;

  constructor(
    private readonly config: ConfigService,
    private readonly reflector: Reflector,
  ) {
    this.defaultLimit = this.positiveInt(
      config.get<string>('RATE_LIMIT_MAX'),
      120,
    );
    this.defaultWindowMs = this.positiveInt(
      config.get<string>('RATE_LIMIT_WINDOW_MS'),
      60_000,
    );

    const timer = setInterval(() => this.sweep(Date.now()), 60_000);
    timer.unref?.();
  }

  canActivate(context: ExecutionContext): boolean {
    const skip = this.reflector.getAllAndOverride<boolean>(
      SKIP_RATE_LIMIT_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (skip) return true;

    const options = this.reflector.getAllAndOverride<RateLimitOptions>(
      RATE_LIMIT_KEY,
      [context.getHandler(), context.getClass()],
    ) ?? { limit: this.defaultLimit, windowMs: this.defaultWindowMs };

    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const key = this.keyFor(context, request);
    const now = Date.now();

    if (this.hits.size > 5_000) this.sweep(now);

    const entry = this.hits.get(key);
    if (!entry || entry.resetAt <= now) {
      const resetAt = now + options.windowMs;
      this.hits.set(key, { count: 1, resetAt });
      this.setHeaders(response, options.limit, options.limit - 1, resetAt);
      return true;
    }

    entry.count += 1;
    const remaining = Math.max(0, options.limit - entry.count);
    this.setHeaders(response, options.limit, remaining, entry.resetAt);

    if (entry.count > options.limit) {
      const retryAfter = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      response.setHeader('Retry-After', String(retryAfter));
      this.logger.warn(
        `Rate limit hit for ${key} (${entry.count}/${options.limit} in ${options.windowMs}ms)`,
      );
      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          error: 'Too Many Requests',
          message: `Too many requests. Please wait ${retryAfter}s and try again.`,
          retryAfter,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    return true;
  }

  private keyFor(context: ExecutionContext, request: Request): string {
    const handler = `${context.getClass().name}.${context.getHandler().name}`;
    return `${handler}:${this.clientIp(request)}`;
  }

  private clientIp(request: Request): string {
    // `trust proxy` is enabled in main.ts, so request.ip already honours the
    // X-Forwarded-For header set by Render/Vercel.
    return (
      request.ip ??
      request.socket?.remoteAddress ??
      request.headers['x-forwarded-for']?.toString() ??
      'unknown'
    );
  }

  private setHeaders(
    response: Response,
    limit: number,
    remaining: number,
    resetAt: number,
  ): void {
    if (response.headersSent) return;
    response.setHeader('X-RateLimit-Limit', String(limit));
    response.setHeader('X-RateLimit-Remaining', String(Math.max(0, remaining)));
    response.setHeader('X-RateLimit-Reset', String(Math.ceil(resetAt / 1000)));
  }

  private sweep(now: number): void {
    for (const [key, entry] of this.hits) {
      if (entry.resetAt <= now) this.hits.delete(key);
    }
  }

  private positiveInt(value: string | undefined, fallback: number): number {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0
      ? Math.floor(parsed)
      : fallback;
  }
}
