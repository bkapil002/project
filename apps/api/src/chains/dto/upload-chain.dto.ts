import { Type } from 'class-transformer';
import { IsInt, IsISO8601, IsNumber, Min } from 'class-validator';

export class UploadChainDto {
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  spot!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  lotSize!: number;

  /** ISO timestamp, e.g. 2026-12-01T09:20:15+05:30 */
  @IsISO8601()
  snapshotTime!: string;
}
