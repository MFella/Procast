import { inject, Injectable } from '@angular/core';
import { CloudProvider } from '../_typings/rest/rest.typings';
import { environment } from '../../environments/environment.development';
import {
  S3Client,
  PutObjectCommand,
  PutObjectCommandOutput,
  ListObjectsCommand,
  ListObjectsCommandOutput,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { FileInteractionService } from './file-interaction.service';
import {
  WorksheetOverview,
  WorksheetRowData,
} from '../_typings/worksheet/worksheet.typings';
import { HttpClient } from '@angular/common/http';
import { EMPTY, Observable } from 'rxjs';
import { CreatedWorksheetDto } from '../_dtos/sheet/created-worksheet.dto';

@Injectable({
  providedIn: 'root',
})
export class RestService {
  // private readonly awsS3Client: S3Client = new S3Client({
  //   region: environment.aws_s3_bucket_region,
  //   credentials: {
  //     accessKeyId: environment.aws_s3_bucket_access_key_id,
  //     secretAccessKey: environment.aws_s3_bucket_secret_access_key,
  //   },
  // });

  private readonly fileInteractionService = inject(FileInteractionService);

  private readonly httpClient = inject(HttpClient);

  constructor() {}

  async uploadFile(provider: CloudProvider, file: File): Promise<void> {
    if (provider === 'aws-s3') {
      await this.uploadFileToAwsS3(file);
      return;
    }

    throw new Error(`Uploading file to ${provider} is not supported yet`);
  }

  async fetchFileListFromAwsS3(): Promise<ListObjectsCommandOutput> {
    const listObjectsCommand = new ListObjectsCommand({
      Bucket: environment.aws_s3_bucket_name,
      Prefix: environment.aws_s3_bucket_default_files_prefix + '-',
    });

    return EMPTY as any; // await this.awsS3Client.send(listObjectsCommand);
  }

  async fetchDefaultFileContentFromAwsS3(
    fileNameSuffix: string
  ): Promise<Map<string, WorksheetRowData>> {
    // const fullFileName =
    //   environment.aws_s3_bucket_default_files_prefix + '-' + fileNameSuffix;
    // const getObjectCommand = new GetObjectCommand({
    //   Key: fullFileName,
    //   Bucket: environment.aws_s3_bucket_name,
    // });

    // const getObjectCommandResult = await this.awsS3Client.send(
    //   getObjectCommand
    // );

    // const stringifiedStream =
    //   await getObjectCommandResult.Body?.transformToString();
    // if (!stringifiedStream) {
    //   throw new Error('Cannot read external file');
    // }

    return EMPTY as any; //this.fileInteractionService.convertCsvStringToMap(stringifiedStream);
  }

  fetchAllUserSheets(
    userId: string,
    docId: string
  ): Observable<WorksheetOverview[]> {
    return this.httpClient.get<WorksheetOverview[]>(
      `${environment.backend_url}/sheet/all/${userId}?docId=${docId}`
    );
  }

  createSheet(
    userId: string,
    sheetName: string
  ): Observable<CreatedWorksheetDto> {
    return this.httpClient.post<CreatedWorksheetDto>(
      `${environment.backend_url}/sheet/create`,
      { userId, sheetName }
    );
  }

  updateSheet(sheetId: string, sheetName: string): Observable<void> {
    return this.httpClient.patch<void>(`${environment.backend_url}/sheet`, {
      id: sheetId,
      name: sheetName,
    });
  }

  private async uploadFileToAwsS3(file: File): Promise<PutObjectCommandOutput> {
    const _putObjectCommand = new PutObjectCommand({
      Bucket: environment.aws_s3_bucket_name,
      Key: file.name,
      Body: file,
      ACL: 'public-read',
    });

    return EMPTY as any; // await this.awsS3Client.send(putObjectCommand);
  }
}
