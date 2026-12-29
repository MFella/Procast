import { Module } from '@nestjs/common';
import { SheetService } from './sheet.service';
import { MongooseModule } from '@nestjs/mongoose';
import { SheetSchema } from '../_schemas/sheet.schema';
import { DocSheetSchema } from '../_schemas/doc-sheet.schema';
import { SheetController } from './sheet.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'Sheet', schema: SheetSchema },
      { name: 'DocSheet', schema: DocSheetSchema },
    ]),
  ],
  controllers: [SheetController],
  providers: [SheetService],
  exports: [SheetService],
})
export class SheetModule {}
