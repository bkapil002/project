import { Body, Controller, Inject, Post } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { RateLimit } from '../common/rate-limit/rate-limit.decorator';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { StrategiesService } from '../strategies/strategies.service';
import { ExplainDto } from './dto/explain.dto';
import { ExplainService } from './explain.service';
import { MockExplainService } from './providers/mock-explain.provider';

@Controller('explain')
export class ExplainController {
  constructor(
    private readonly strategies: StrategiesService,
    @Inject(ExplainService) private readonly explainer: ExplainService,
  ) {}

  @RateLimit({ limit: 6, windowMs: 60_000 })
  @Post()
  async explain(@CurrentUser() user: AuthUser, @Body() dto: ExplainDto) {
    const payload = await this.strategies.getResultForUser(
      user.sub,
      dto.strategyId,
    );

    try {
      return await this.explainer.explain(payload);
    } catch (error) {
      // Never let a provider outage hide the rest of the results page.
      const fallback = await new MockExplainService().explain(payload);
      return {
        ...fallback,
        warning:
          'The configured AI provider failed, so a mock explanation was served instead.',
        detail: (error as Error).message,
      };
    }
  }
}
