import { IsNotEmpty, IsString } from 'class-validator';

export class CreateSheetDTO {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  userId: string;

  @IsString()
  @IsNotEmpty()
  docId: string;
}
