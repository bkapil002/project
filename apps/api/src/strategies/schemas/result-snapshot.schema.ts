import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes } from 'mongoose';

@Schema({ collection: 'result_snapshots', timestamps: true })
export class ResultSnapshot {
  @Prop({ required: true, index: true })
  strategyId!: string;

  @Prop({ required: true, index: true })
  userId!: string;

  /** The full StrategyResult returned to the client. */
  @Prop({ required: true, type: SchemaTypes.Mixed })
  result!: unknown;
}

export type ResultSnapshotDocument = HydratedDocument<ResultSnapshot>;
export const ResultSnapshotSchema =
  SchemaFactory.createForClass(ResultSnapshot);
