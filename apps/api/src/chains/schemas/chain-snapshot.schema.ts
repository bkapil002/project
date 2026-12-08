import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema({ _id: false })
export class ChainRow {
  @Prop({ required: true })
  strike!: number;

  @Prop({ required: true })
  type!: string;

  @Prop({ required: true })
  ltp!: number;

  @Prop({ required: true })
  bid!: number;

  @Prop({ required: true })
  ask!: number;

  @Prop({ required: true })
  oi!: number;
}

export const ChainRowSchema = SchemaFactory.createForClass(ChainRow);

@Schema({ collection: 'chain_snapshots', timestamps: true })
export class ChainSnapshot {
  @Prop({ required: true, index: true })
  userId!: string;

  @Prop({ required: true })
  symbol!: string;

  @Prop({ required: true })
  expiry!: string;

  @Prop({ required: true })
  spot!: number;

  @Prop({ required: true })
  lotSize!: number;

  @Prop({ required: true })
  snapshotTime!: string;

  @Prop({ required: true, type: [ChainRowSchema] })
  rows!: ChainRow[];
}

export type ChainSnapshotDocument = HydratedDocument<ChainSnapshot>;
export const ChainSnapshotSchema = SchemaFactory.createForClass(ChainSnapshot);
