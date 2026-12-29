import { IsString, IsOptional, IsBoolean } from 'class-validator';

export class UpdateSheetDTO {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  id: string;
}
