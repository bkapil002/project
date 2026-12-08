import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  ResultSnapshot,
  ResultSnapshotSchema,
} from './schemas/result-snapshot.schema';
import { StrategiesController } from './strategies.controller';
import { StrategiesService } from './strategies.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ResultSnapshot.name, schema: ResultSnapshotSchema },
    ]),
  ],
  controllers: [StrategiesController],
  providers: [StrategiesService],
  exports: [StrategiesService],
})
export class StrategiesModule {}
