import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsIn,
  IsInt,
  IsISO8601,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { OptionType, Side } from '@optionlens/engine';

export class LegDto {
  @IsIn(['BUY', 'SELL'])
  side!: Side;

  @IsIn(['CE', 'PE'])
  type!: OptionType;

  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  strike!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  lots!: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  ltp!: number;
}

export class StrategyInputDto {
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  spot!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  lotSize!: number;

  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'expiry must be YYYY-MM-DD',
  })
  expiry!: string;

  @IsISO8601()
  snapshotTime!: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  rate?: number;

  @ValidateNested({ each: true })
  @Type(() => LegDto)
  @ArrayMinSize(1)
  @ArrayMaxSize(4)
  legs!: LegDto[];
}

export class CreateStrategyDto extends StrategyInputDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  chainId?: string;
}
