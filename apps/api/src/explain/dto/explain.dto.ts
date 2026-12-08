import { IsNotEmpty, IsString } from 'class-validator';

export class ExplainDto {
  @IsString()
  @IsNotEmpty()
  strategyId!: string;
}
