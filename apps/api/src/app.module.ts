import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './auth/auth.guard';
import { ChainsModule } from './chains/chains.module';
import { RateLimitGuard } from './common/rate-limit/rate-limit.guard';
import { EngineModule } from './engine/engine.module';
import { ExplainModule } from './explain/explain.module';
import { HealthController } from './health/health.controller';
import { PrismaModule } from './prisma/prisma.module';
import { StrategiesModule } from './strategies/strategies.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
    }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri:
          config.get<string>('MONGODB_URI') ??
          'mongodb://localhost:27017/optionlens',
        retryAttempts: 10,
        retryDelay: 3000,
      }),
    }),
    PrismaModule,
    AuthModule,
    ChainsModule,
    StrategiesModule,
    EngineModule,
    ExplainModule,
  ],
  controllers: [HealthController],
  providers: [
    // Rate limiting runs before authentication so login/signup are protected
    // even though they do not require a token.
    {
      provide: APP_GUARD,
      useClass: RateLimitGuard,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
