import { IsBoolean, IsString } from 'class-validator';

export class CreatedWorksheetDto {
  @IsString()
  id = '';

  @IsString()
  name = '';

  @IsBoolean()
  isSheetSelected = false;
}
