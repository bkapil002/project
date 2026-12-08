import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, isValidObjectId } from 'mongoose';
import { parse } from 'csv-parse/sync';
import { impliedVolatility, yearsToExpiry } from '@optionlens/engine';
import { UploadChainDto } from './dto/upload-chain.dto';
import {
  ChainRow,
  ChainSnapshot,
  ChainSnapshotDocument,
} from './schemas/chain-snapshot.schema';

const REQUIRED_COLUMNS = [
  'symbol',
  'expiry',
  'strike',
  'type',
  'ltp',
  'bid',
  'ask',
  'oi',
];

const MAX_ROWS = 5000;
const MAX_REPORTED_ERRORS = 100;

interface CsvRowError {
  row: number;
  message: string;
}

function toNumber(value: unknown): number {
  if (value === undefined || value === null) return NaN;
  const text = String(value).trim();
  if (text === '') return NaN;
  return Number(text);
}

@Injectable()
export class ChainsService {
  constructor(
    @InjectModel(ChainSnapshot.name)
    private readonly chains: Model<ChainSnapshot>,
    private readonly config: ConfigService,
  ) {}

  async upload(
    userId: string,
    dto: UploadChainDto,
    file: Buffer,
  ): Promise<unknown> {
    const text = file.toString('utf-8').replace(/^\uFEFF/, '');
    if (!text.trim()) {
      throw new BadRequestException('CSV file is empty');
    }

    const headerLine = text.split(/\r?\n/, 1)[0] ?? '';
    const headers = headerLine
      .split(',')
      .map((header) => header.trim().toLowerCase());
    const missing = REQUIRED_COLUMNS.filter(
      (column) => !headers.includes(column),
    );
    if (missing.length > 0) {
      throw new BadRequestException({
        message: `CSV is missing required columns: ${missing.join(', ')}`,
        errors: missing.map((column) => ({
          row: 1,
          message: `Missing column "${column}"`,
        })),
      });
    }

    let records: Record<string, string>[];
    try {
      records = parse(text, {
        columns: (header: string[]) =>
          header.map((name) => name.trim().toLowerCase()),
        skip_empty_lines: true,
        trim: true,
      });
    } catch (error) {
      throw new BadRequestException(
        `Could not parse CSV: ${(error as Error).message}`,
      );
    }

    if (records.length === 0) {
      throw new BadRequestException('CSV has a header but no data rows');
    }
    if (records.length > MAX_ROWS) {
      throw new BadRequestException(
        `CSV has ${records.length} rows; the limit is ${MAX_ROWS}`,
      );
    }

    const errors: CsvRowError[] = [];
    const rows: ChainRow[] = [];
    const seen = new Map<string, number>();
    let symbol: string | undefined;
    let expiry: string | undefined;

    records.forEach((record, index) => {
      const row = index + 2; // header is line 1
      const rowSymbol = (record.symbol ?? '').trim();
      const rowExpiry = (record.expiry ?? '').trim();
      const strike = toNumber(record.strike);
      const type = (record.type ?? '').trim().toUpperCase();
      const ltp = toNumber(record.ltp);
      const bid = toNumber(record.bid);
      const ask = toNumber(record.ask);
      const oi = toNumber(record.oi);

      if (!rowSymbol) {
        errors.push({ row, message: 'symbol is required' });
      } else if (symbol === undefined) {
        symbol = rowSymbol;
      } else if (symbol !== rowSymbol) {
        errors.push({
          row,
          message: `symbol "${rowSymbol}" does not match "${symbol}"`,
        });
      }

      if (!/^\d{4}-\d{2}-\d{2}$/.test(rowExpiry)) {
        errors.push({
          row,
          message: `expiry "${rowExpiry}" must be YYYY-MM-DD`,
        });
      } else if (expiry === undefined) {
        expiry = rowExpiry;
      } else if (expiry !== rowExpiry) {
        errors.push({
          row,
          message: `expiry "${rowExpiry}" does not match "${expiry}"`,
        });
      }

      if (!Number.isFinite(strike) || strike <= 0) {
        errors.push({ row, message: 'strike must be a positive number' });
      }
      if (type !== 'CE' && type !== 'PE') {
        errors.push({ row, message: 'type must be CE or PE' });
      }

      const prices: Array<[string, number]> = [
        ['ltp', ltp],
        ['bid', bid],
        ['ask', ask],
      ];
      for (const [name, value] of prices) {
        if (!Number.isFinite(value)) {
          errors.push({ row, message: `${name} must be a number` });
        } else if (value < 0) {
          errors.push({ row, message: `${name} cannot be negative` });
        }
      }
      if (!Number.isFinite(oi) || oi < 0) {
        errors.push({ row, message: 'oi must be a non-negative number' });
      }
      if (Number.isFinite(bid) && Number.isFinite(ask) && bid > ask) {
        errors.push({
          row,
          message: `bid (${bid}) is above ask (${ask})`,
        });
      }

      if (Number.isFinite(strike) && (type === 'CE' || type === 'PE')) {
        const key = `${strike}:${type}`;
        const firstRow = seen.get(key);
        if (firstRow !== undefined) {
          errors.push({
            row,
            message: `duplicate strike ${strike} ${type} (first seen on row ${firstRow})`,
          });
        } else {
          seen.set(key, row);
        }
      }

      rows.push({ strike, type, ltp, bid, ask, oi });
    });

    if (errors.length > 0) {
      throw new BadRequestException({
        message: `CSV validation failed with ${errors.length} problem(s)`,
        errors: errors.slice(0, MAX_REPORTED_ERRORS),
        totalErrors: errors.length,
      });
    }

    try {
      yearsToExpiry(new Date(dto.snapshotTime), expiry as string);
    } catch (error) {
      throw new BadRequestException({
        message: 'Invalid snapshot time',
        errors: [{ row: 0, message: (error as Error).message }],
      });
    }

    const doc = await this.chains.create({
      userId,
      symbol,
      expiry,
      spot: dto.spot,
      lotSize: dto.lotSize,
      snapshotTime: dto.snapshotTime,
      rows,
    });

    return this.serialize(doc);
  }

  async findOne(userId: string, id: string): Promise<unknown> {
    if (!isValidObjectId(id)) {
      throw new NotFoundException('Option chain not found');
    }
    const doc = await this.chains.findOne({ _id: id, userId });
    if (!doc) throw new NotFoundException('Option chain not found');
    return this.serialize(doc);
  }

  /**
   * One solved implied volatility per strike for calls and puts.
   * Used by the web app's volatility-smile chart.
   */
  async smile(userId: string, id: string): Promise<unknown> {
    if (!isValidObjectId(id)) {
      throw new NotFoundException('Option chain not found');
    }
    const doc = await this.chains.findOne({ _id: id, userId });
    if (!doc) throw new NotFoundException('Option chain not found');

    const timeYears = yearsToExpiry(doc.snapshotTime, doc.expiry);
    const rate = Number(this.config.get<string>('RISK_FREE_RATE') ?? 0.065);
    const byStrike = new Map<
      number,
      { strike: number; ce: number | null; pe: number | null }
    >();

    for (const row of doc.rows) {
      if (row.type !== 'CE' && row.type !== 'PE') continue;
      const solved = impliedVolatility(
        row.ltp,
        doc.spot,
        row.strike,
        timeYears,
        rate,
        row.type,
      );
      const entry =
        byStrike.get(row.strike) ??
        ({ strike: row.strike, ce: null, pe: null } as {
          strike: number;
          ce: number | null;
          pe: number | null;
        });
      if (row.type === 'CE') entry.ce = solved.iv;
      else entry.pe = solved.iv;
      byStrike.set(row.strike, entry);
    }

    return {
      id: doc._id.toString(),
      symbol: doc.symbol,
      spot: doc.spot,
      expiry: doc.expiry,
      snapshotTime: doc.snapshotTime,
      points: [...byStrike.values()].sort((a, b) => a.strike - b.strike),
    };
  }

  private serialize(doc: ChainSnapshotDocument): unknown {
    const object = doc.toObject() as unknown as Record<string, unknown>;
    return {
      id: doc._id.toString(),
      symbol: object.symbol,
      expiry: object.expiry,
      spot: object.spot,
      lotSize: object.lotSize,
      snapshotTime: object.snapshotTime,
      rows: (object.rows as ChainRow[]).map((row) => ({
        strike: row.strike,
        type: row.type,
        ltp: row.ltp,
        bid: row.bid,
        ask: row.ask,
        oi: row.oi,
      })),
      createdAt: object.createdAt,
    };
  }
}
