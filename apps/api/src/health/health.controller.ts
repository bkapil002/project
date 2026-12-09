import { Controller, Get } from '@nestjs/common';
import { Public } from '../common/decorators/public.decorator';
import { SkipRateLimit } from '../common/rate-limit/rate-limit.decorator';

@Controller('health')
export class HealthController {
  @Public()
  @SkipRateLimit()
  @Get()
  check() {
    return {
      status: 'ok',
      service: 'optionlens-api',
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  }
}
