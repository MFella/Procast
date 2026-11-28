import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document } from 'mongoose';
import { Sheet } from './sheet.schema';

@Schema()
export class DocSheet extends Document {
  @Prop()
  userId: string;

  @Prop()
  docId: string;

  @Prop([{ type: mongoose.Schema.Types.ObjectId, ref: 'Sheet' }])
  sheets: Sheet[];
}

export const DocSheetSchema = SchemaFactory.createForClass(DocSheet);
