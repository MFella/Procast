import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { firstValueFrom, Observable, throwError } from 'rxjs';
import { PredictionService } from '../_services/prediction.service';
import { cachedTrainConfigResolver } from './cached-train-config.resolver';

describe('cachedTrainConfigResolver', () => {
  it('lets the page open when the API is unavailable', async () => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: PredictionService,
          useValue: {
            getCachedPredictionConfig: () =>
              throwError(() => new Error('no API')),
          },
        },
      ],
    });

    const result = TestBed.runInInjectionContext(() =>
      cachedTrainConfigResolver(
        {} as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot
      )
    ) as Observable<unknown>;

    await expect(firstValueFrom(result)).resolves.toBeUndefined();
  });
});
