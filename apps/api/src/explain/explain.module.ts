import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { StrategiesModule } from '../strategies/strategies.module';
import { ExplainController } from './explain.controller';
import { ExplainService } from './explain.service';
import { MockExplainService } from './providers/mock-explain.provider';
import { OpenAiExplainService } from './providers/openai-explain.provider';

@Module({
  imports: [StrategiesModule],
  controllers: [ExplainController],
  providers: [
    {
      provide: ExplainService,
      inject: [ConfigService],
      useFactory: (config: ConfigService): ExplainService => {
        const provider = (config.get<string>('EXPLAIN_PROVIDER') ?? 'mock')
          .trim()
          .toLowerCase();
        if (provider === 'openai') {
          const apiKey = config.get<string>('OPENAI_API_KEY');
          if (apiKey) {
            return new OpenAiExplainService(
              apiKey,
              config.get<string>('OPENAI_MODEL') ?? 'gpt-4o-mini',
            );
          }
          // eslint-disable-next-line no-console
          console.warn(
            'EXPLAIN_PROVIDER=openai but OPENAI_API_KEY is empty; using mock provider.',
          );
        }
        return new MockExplainService();
      },
    },
  ],
})
export class ExplainModule {}
