import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, of } from 'rxjs';
import { PredictionService } from '../_services/prediction.service';
import { AvailableCachedTrainingOptionsDTO } from '../_dtos/prediction/available-cached-training-options.dto';

export const cachedTrainConfigResolver: ResolveFn<
  AvailableCachedTrainingOptionsDTO | undefined
> = () => {
  // The list only adds "cached" icons, so a missing API must not block the page
  return inject(PredictionService)
    .getCachedPredictionConfig()
    .pipe(catchError(() => of(undefined)));
};
