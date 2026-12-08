import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Leg, Strategy } from '@prisma/client';
import {
  analyseStrategy,
  expiryInstant,
  OptionType,
  Side,
  StrategyInput,
  StrategyResult,
} from '@optionlens/engine';
import { Model } from 'mongoose';
import { PrismaService } from '../prisma/prisma.service';
import { CreateStrategyDto } from './dto/strategy.dto';
import { ResultSnapshot } from './schemas/result-snapshot.schema';

type StrategyWithLegs = Strategy & { legs: Leg[] };

@Injectable()
export class StrategiesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    @InjectModel(ResultSnapshot.name)
    private readonly results: Model<ResultSnapshot>,
  ) {}

  async create(userId: string, dto: CreateStrategyDto): Promise<unknown> {
    const input: StrategyInput = {
      spot: dto.spot,
      lotSize: dto.lotSize,
      expiry: dto.expiry,
      snapshotTime: dto.snapshotTime,
      rate: dto.rate ?? this.defaultRate(),
      legs: dto.legs.map((leg) => ({
        side: leg.side,
        type: leg.type,
        strike: leg.strike,
        lots: leg.lots,
        ltp: leg.ltp,
      })),
    };
    const result = this.run(input);

    const created = await this.prisma.strategy.create({
      data: {
        name: dto.name,
        userId,
        chainId: dto.chainId,
        spot: dto.spot,
        lotSize: dto.lotSize,
        expiry: expiryInstant(dto.expiry),
        snapshotTime: new Date(dto.snapshotTime),
        rate: input.rate,
        legs: {
          create: dto.legs.map((leg) => ({
            side: leg.side,
            type: leg.type,
            strike: leg.strike,
            lots: leg.lots,
            ltp: leg.ltp,
          })),
        },
      },
    });

    await this.results.create({ strategyId: created.id, userId, result });

    return {
      id: created.id,
      name: created.name,
      chainId: created.chainId,
      createdAt: created.createdAt,
      input,
      result,
    };
  }

  async list(userId: string): Promise<unknown[]> {
    const strategies = await this.prisma.strategy.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { legs: true } } },
    });

    return strategies.map((strategy) => ({
      id: strategy.id,
      name: strategy.name,
      spot: strategy.spot,
      lotSize: strategy.lotSize,
      expiry: strategy.expiry,
      createdAt: strategy.createdAt,
      legCount: strategy._count.legs,
    }));
  }

  async get(userId: string, id: string): Promise<unknown> {
    const strategy = await this.prisma.strategy.findFirst({
      where: { id, userId },
      include: { legs: true },
    });
    if (!strategy) throw new NotFoundException('Strategy not found');

    const input = this.toInput(strategy);
    const latest = await this.results
      .findOne({ strategyId: id })
      .sort({ createdAt: -1 });
    const result =
      (latest?.result as StrategyResult | undefined) ?? this.run(input);

    return {
      id: strategy.id,
      name: strategy.name,
      chainId: strategy.chainId,
      createdAt: strategy.createdAt,
      input,
      result,
    };
  }

  async getResultForUser(
    userId: string,
    id: string,
  ): Promise<{ name: string; result: StrategyResult }> {
    const strategy = await this.prisma.strategy.findFirst({
      where: { id, userId },
      include: { legs: true },
    });
    if (!strategy) throw new NotFoundException('Strategy not found');

    // Recompute from the stored legs instead of trusting a cached snapshot:
    // the explainer must only ever see numbers produced by the engine now.
    return { name: strategy.name, result: this.run(this.toInput(strategy)) };
  }

  async remove(userId: string, id: string): Promise<{ deleted: boolean }> {
    const strategy = await this.prisma.strategy.findFirst({
      where: { id, userId },
    });
    if (!strategy) throw new NotFoundException('Strategy not found');

    await this.prisma.strategy.delete({ where: { id } });
    await this.results.deleteMany({ strategyId: id });
    return { deleted: true };
  }

  private toInput(strategy: StrategyWithLegs): StrategyInput {
    return {
      spot: strategy.spot,
      lotSize: strategy.lotSize,
      // Stored as a UTC instant; the date part is the IST expiry date.
      expiry: strategy.expiry.toISOString().slice(0, 10),
      snapshotTime: strategy.snapshotTime.toISOString(),
      rate: strategy.rate,
      legs: strategy.legs.map((leg) => ({
        side: leg.side as Side,
        type: leg.type as OptionType,
        strike: leg.strike,
        lots: leg.lots,
        ltp: leg.ltp,
      })),
    };
  }

  private run(input: StrategyInput): StrategyResult {
    try {
      return analyseStrategy(input);
    } catch (error) {
      throw new BadRequestException((error as Error).message);
    }
  }

  private defaultRate(): number {
    return Number(this.config.get<string>('RISK_FREE_RATE') ?? 0.065);
  }
}
