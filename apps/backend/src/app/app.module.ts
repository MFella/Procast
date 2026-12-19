import { Module } from '@nestjs/common';
import { PredictionModule } from './prediction/prediction.module';
import { BullModule } from '@nestjs/bullmq';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { SheetModule } from './sheet/sheet.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    BullModule.forRoot({
      connection: {
        port: 6379,
        host: 'localhost',
      },
      defaultJobOptions: {
        removeOnFail: true,
        removeOnComplete: true,
      },
    }),
    PredictionModule,
    SheetModule,
    DatabaseModule
  ],
  providers: [
  ],
})
export class AppModule { }
