import { IsBoolean, IsString } from 'class-validator';

export class CreatedWorksheetDto {
  @IsString()
  id: string = '';

  @IsString()
  name: string = '';

  @IsBoolean()
  isSheetSelected: boolean = false;
}
