import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class Sheet extends Document {
  @Prop()
  name: string;

  @Prop()
  userId: string;

  @Prop()
  docId: string;

  @Prop()
  isSheetSelected: boolean;
}

export const SheetSchema = SchemaFactory.createForClass(Sheet);
