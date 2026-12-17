import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { TrainingConfig } from '../_typings/workspace/sidebar-config.typings';
import { environment } from '../../environments/environment.development';
import { ScheduledPredictionDTO } from '../_dtos/prediction/generated-prediction.dto';
import { TrainingConverter } from '../_helpers/training-converter';
import { AvailableCachedTrainingOptionsDTO } from '../_dtos/prediction/available-cached-training-options.dto';
import { PredictionServiceClient } from '../../.proto/prediction.pbsc';
import {
  PredictionProgressRequest,
  PredictionProgressResponse,
} from '../../.proto/prediction.pb';

@Injectable({
  providedIn: 'root',
})
export class PredictionService {
  private readonly httpClient = inject(HttpClient);
  private readonly predictionServiceClient = inject(PredictionServiceClient);

  schedulePrediction(
    data: Array<number>,
    trainingConfig: TrainingConfig
  ): Observable<ScheduledPredictionDTO> {
    return this.httpClient.post<ScheduledPredictionDTO>(
      `${this.getBackendUrl()}`,
      {
        data,
        trainingConfig: {
          ...trainingConfig,
          basicLayer: TrainingConverter.convertLayerToTensorFn(
            trainingConfig.basicLayer
          ),
          helpLayer: TrainingConverter.convertLayerToTensorFn(
            trainingConfig.helpLayer
          ),
        },
      }
    );
  }

  getPredictionData(predictionJobId: string): Observable<Array<number>> {
    return this.httpClient.get<Array<number>>(
      `${this.getBackendUrl()}/cached/${predictionJobId}`
    );
  }

  getCachedPredictionConfig(): Observable<AvailableCachedTrainingOptionsDTO> {
    return this.httpClient.get<AvailableCachedTrainingOptionsDTO>(
      `${this.getBackendUrl()}/cached-train-config`
    );
  }

  observePredictionProgress(
    jobId: string
  ): Observable<PredictionProgressResponse | null> {
    if (!jobId) {
      return of(null);
    }

    const predictionStatusRequest = new PredictionProgressRequest({ jobId });

    return this.predictionServiceClient.observeProgress(
      predictionStatusRequest
    );
  }

  stopPrediction(jobId: string): Observable<void> {
    return this.httpClient.delete<void>(
      `${this.getBackendUrl()}/stop/${jobId}`
    );
  }

  private getBackendUrl(): string {
    return `${environment.backend_url}/prediction`;
  }
}
