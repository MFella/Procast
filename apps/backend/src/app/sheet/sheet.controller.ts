import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Query,
  BadRequestException,
  Patch,
} from '@nestjs/common';
import { SheetService } from './sheet.service';
import { SheetDTO } from '../_dtos/sheet/sheet.dto';
import { CreateSheetDTO } from '../_dtos/sheet/create-sheet.dto';
import { UpdateSheetDTO } from '../_dtos/sheet/update-sheet.dto';

@Controller('sheet')
export class SheetController {
  constructor(private readonly sheetService: SheetService) {}

  @Get('all/:userId')
  async getAllSheets(
    @Param('userId') userId: string,
    @Query('docId') docId: string
  ): Promise<SheetDTO[]> {
    if (!docId || !userId) {
      throw new BadRequestException('Provided arguments are invaid or missing');
    }
    return await this.sheetService.getAllSheets(userId, docId);
  }

  @Post()
  async createSheet(@Body() sheetDataDTO: CreateSheetDTO): Promise<SheetDTO> {
    return await this.sheetService.createSheet(sheetDataDTO);
  }

  @Patch()
  async updateSheet(@Body() sheetDataDTO: UpdateSheetDTO): Promise<SheetDTO> {
    return await this.sheetService.updateSheet(sheetDataDTO);
  }
}
