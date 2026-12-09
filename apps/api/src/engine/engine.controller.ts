import { BadRequestException, Body, Controller, Post } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { analyseStrategy } from '@optionlens/engine';
import { RateLimit } from '../common/rate-limit/rate-limit.decorator';
import { StrategyInputDto } from '../strategies/dto/strategy.dto';

@Controller('engine')
export class EngineController {
  constructor(private readonly config: ConfigService) {}

  /** Pure calculation preview – nothing is saved. */
  @RateLimit({ limit: 40, windowMs: 60_000 })
  @Post('preview')
  preview(@Body() dto: StrategyInputDto) {
    const rate =
      dto.rate ?? Number(this.config.get<string>('RISK_FREE_RATE') ?? 0.065);
    try {
      return analyseStrategy({
        spot: dto.spot,
        lotSize: dto.lotSize,
        expiry: dto.expiry,
        snapshotTime: dto.snapshotTime,
        rate,
        legs: dto.legs,
      });
    } catch (error) {
      throw new BadRequestException((error as Error).message);
    }
  }
}
