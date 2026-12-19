import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateSheetDTO } from '../_dtos/sheet/create-sheet.dto';
import { SheetDTO } from '../_dtos/sheet/sheet.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Sheet } from '../_schemas/sheet.schema';
import { Model } from 'mongoose';
import { UpdateSheetDTO } from '../_dtos/sheet/update-sheet.dto';
import { DocSheet } from '../_schemas/doc-sheet.schema';

@Injectable()
export class SheetService {
  private static readonly DEFAULT_SHEET_NAME = 'Untilted';

  constructor(
    @InjectModel(Sheet.name) private readonly sheetModel: Model<Sheet>,
    @InjectModel(DocSheet.name) private readonly docSheetModel: Model<DocSheet>
  ) {}

  async createSheet(createSheetDTO: CreateSheetDTO): Promise<SheetDTO> {
    const sheetFromDB = await this.sheetModel
      .findById(createSheetDTO.docId)
      .exec();
    if (sheetFromDB) {
      throw new BadRequestException('Sheet already exists');
    }

    const sheet = new this.sheetModel(createSheetDTO);
    await sheet.save();
    return { name: sheet.name, id: sheet._id.toString() };
  }

  async updateSheet(updateSheetDto: UpdateSheetDTO): Promise<SheetDTO> {
    const sheet = await this.sheetModel.findById(updateSheetDto.id).exec();
    if (!sheet) {
      throw new Error('Sheet not found');
    }
    Object.assign(sheet, updateSheetDto);
    await sheet.save();
    return {
      name: sheet.name,
      id: sheet._id.toString(),
      isSelected: sheet.isSheetSelected,
    };
  }

  async getAllSheets(userId: string, docId: string): Promise<SheetDTO[]> {
    let docSheet = await this.docSheetModel
      .findOne({ userId, docId })
      .populate('sheets')
      .exec();

    if (!docSheet) {
      docSheet = new this.docSheetModel({ userId, docId });
      const newSheet = new this.sheetModel({
        name: SheetService.DEFAULT_SHEET_NAME,
        userId,
        docId,
      });
      await newSheet.save();
      docSheet.sheets.push(newSheet);
      await docSheet.save();
    }

    return docSheet.sheets.map((sheet) => ({
      name: sheet.name,
      id: sheet._id.toString(),
      isSelected: sheet.isSheetSelected,
    }));
  }
}
