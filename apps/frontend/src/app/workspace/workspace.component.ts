import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
  OnInit,
  TemplateRef,
  viewChild,
  DOCUMENT
} from '@angular/core';
import { WorksheetComponent } from '../worksheet/worksheet.component';
import { MatDialog } from '@angular/material/dialog';
import { LoadDataComponent } from '../load-data/load-data.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import {
  ChartConfig,
  FileSave,
  Optimizer,
  TrainingConfig,
} from '../_typings/workspace/sidebar-config.typings';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { AsyncPipe, NgClass, NgTemplateOutlet } from '@angular/common';
import {
  WorksheetOverview,
  WorksheetRowData,
} from '../_typings/worksheet/worksheet.typings';
import { Store } from '@ngrx/store';
import { seriesDataActions } from '../architecture/actions/series-data.actions';
import {
  selectSeriesData,
  selectSidebarConfig,
} from '../architecture/selectors';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
  DisplayConfigModal,
  SudoRedoActionPayload,
} from '../_typings/workspace/actions/workspace-actions.typings';
import { FileInteractionService } from '../_services/file-interaction.service';
import { TypeHelper } from '../_helpers/type-helper';
import { AlertService } from '../_services/alert.service';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

import {
  MatProgressBarModule,
  ProgressBarMode,
} from '@angular/material/progress-bar';
import { SidebarComponent } from '../sidebar/sidebar.component';
import {
  defaultIfEmpty,
  filter,
  firstValueFrom,
  map,
  merge,
  Observable,
  Subject,
  switchMap,
  take,
  takeUntil,
  catchError,
  of,
} from 'rxjs';
import { GenericModalComponent } from '../generic-modal/generic-modal.component';
import { ActionButtonConfig } from '../_typings/action-buttons/action-buttons.typings';
import { ActionButtonComponent } from '../action-button/action-button.component';
import { PredictionService } from '../_services/prediction.service';
import { ActivatedRoute } from '@angular/router';
import { AvailableCachedTrainingOptionsDTO } from '../_dtos/prediction/available-cached-training-options.dto';
import {
  getUtilIconsResolver,
  UtilIconsResolver,
} from '../common/action-buttons/buttons-config';
import { DomSanitizer } from '@angular/platform-browser';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { RestService } from '../_services/rest.service';
import { AuthService } from '../_services/auth.service';
import { ChartComponent } from '../chart/chart.component';
import { LocalStorageService } from '../local-storage.service';

@Component({
  selector: 'app-workspace',
  imports: [
    WorksheetComponent,
    MatSelectModule,
    MatInputModule,
    FormsModule,
    ReactiveFormsModule,
    MatCheckboxModule,
    NgClass,
    MatTooltipModule,
    MatTabsModule,
    MatIconModule,
    MatButtonModule,
    SidebarComponent,
    NgTemplateOutlet,
    ActionButtonComponent,
    MatProgressBarModule,
    AsyncPipe,
    ChartComponent
],
  templateUrl: './workspace.component.html',
  styleUrl: './workspace.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkspaceComponent implements OnInit {
  private worksheetNameInput = viewChild.required('worksheetNameInput');

  private static readonly MINIMAL_SEQUENCE_LENGTH = 6;
  private static readonly UNDO_REDO_LENGTH_THRESHOLD = 20;
  private static readonly CHART_AXES_HIDE_THRESHOLD_PX = 500;
  private static readonly PREDICTION_COMPLETED_VALUE = 100;
  private static readonly PLACEHOLDER_WORKSHEET_NAME = 'Untitled';

  private readonly utilIconsResolver: UtilIconsResolver = getUtilIconsResolver(
    inject(DomSanitizer)
  );
  private readonly matDialog = inject(MatDialog);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);
  private readonly store = inject(Store);
  private readonly fileInteractionService = inject(FileInteractionService);
  readonly #destroyRef = inject(DestroyRef);
  private readonly alertService = inject(AlertService);
  private readonly predictionService = inject(PredictionService);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly restService = inject(RestService);
  private readonly authService = inject(AuthService);
  private readonly localStorageService = inject(LocalStorageService);

  private readonly requestCancelled$: Subject<void> = new Subject<void>();

  userWorksheets: Array<WorksheetOverview> = [];
  private trainingConfig?: TrainingConfig;
  private fileSaveConfig?: FileSave;
  updateChartSubject: Subject<{ shouldAxesBeVisible: boolean } | void> =
    new Subject<{ shouldAxesBeVisible: boolean } | void>();
  cachedTrainConfigOpts?: AvailableCachedTrainingOptionsDTO;

  isMobile$: Observable<boolean> = inject(BreakpointObserver)
    .observe([Breakpoints.XSmall])
    .pipe(map((breakpointState) => !breakpointState.matches));

  worksheetData: Map<string, WorksheetRowData> = new Map<
    string,
    WorksheetRowData
  >();
  isPredictionInProgress = false;
  lastPredictionFailed = false;

  isEditingWorksheetName = false;
  computationProgressValue = 0;
  computationProgressBarMode: ProgressBarMode = 'determinate';
  scheduledPredictionJobId = '';

  excludedOptimizersFromLearningRate: Array<Optimizer> = ['adadelta'];
  canStartPrediction = false;
  canSaveResults = false;
  generatePredictionTooltip = '';
  undoActions: Array<SudoRedoActionPayload> = [];
  redoActions: Array<SudoRedoActionPayload> = [];
  lastPerformedUserAction?: DisplayConfigModal;
  resizeObserver: ResizeObserver = new ResizeObserver(
    this.onResizeObserverCb.bind(this)
  );

  private stopPredictionActionButtonConfig: ActionButtonConfig = {
    label: 'Stop',
    sanitizedIconPath: this.utilIconsResolver('cancel'),
    clickCallback: () => this.requestCancelled$.next(),
    resolveLinkDisabled: () => false,
  };

  private generatePredictionActionButtonConfig: ActionButtonConfig = {
    label: 'Generate',
    sanitizedIconPath: this.utilIconsResolver('play'),
    clickCallback: this.schedulePrediction.bind(this),
    resolveLinkDisabled: () =>
      !this.canStartPrediction || this.isPredictionInProgress,
  };

  actionButtonConfigList: Array<ActionButtonConfig> = [
    this.generatePredictionActionButtonConfig,
    {
      label: 'Load',
      sanitizedIconPath: this.utilIconsResolver('import'),
      clickCallback: this.openLoadDataModal.bind(this),
      resolveLinkDisabled: () => this.isPredictionInProgress,
    },
    {
      label: 'Random',
      sanitizedIconPath: this.utilIconsResolver('blitz'),
      clickCallback: this.generateRandomData.bind(this),
      resolveLinkDisabled: () => this.isPredictionInProgress,
    },
    {
      label: 'Save',
      sanitizedIconPath: this.utilIconsResolver('export'),
      clickCallback: this.savePredictionResults.bind(this),
      resolveLinkDisabled: () => this.isPredictionInProgress,
    },
    {
      label: 'Redo',
      sanitizedIconPath: this.utilIconsResolver('redo'),
      clickCallback: this.performRedo.bind(this),
      resolveLinkDisabled: () =>
        !this.redoActions.length || this.isPredictionInProgress,
    },
    {
      label: 'Undo',
      sanitizedIconPath: this.utilIconsResolver('undo'),
      clickCallback: this.performUndo.bind(this),
      resolveLinkDisabled: () =>
        !this.undoActions.length || this.isPredictionInProgress,
    },
  ];

  readonly document = inject(DOCUMENT);

  constructor() {
    this.resizeObserver.observe(this.document.body);
  }

  ngOnInit(): void {
    this.observeSidebarConfigChanged();
    this.observeUserWorksheets();
    this.observeWorksheetData();
    this.generateRandomData();

    this.observeCachedTrainConfigOptions();
    this.observeComputationStopRequested();
  }

  openLoadDataModal(): void {
    const matDialogRef = this.matDialog.open(LoadDataComponent, {
      width: '700px',
      enterAnimationDuration: 200,
      exitAnimationDuration: 300,
    });

    matDialogRef
      .afterClosed()
      .pipe(takeUntilDestroyed(this.#destroyRef))
      .subscribe(({ event, data }) => {
        if (event === 'success' && data.seriesData?.size) {
          this.store.dispatch(
            seriesDataActions.update({
              seriesData: data.seriesData,
              eventSource: 'load',
            })
          );
          this.changeDetectorRef.detectChanges();
        }
      });
  }

  async schedulePrediction(): Promise<void> {
    try {
      this.lastPredictionFailed = false;
      this.computationProgressBarMode = 'query';
      this.isPredictionInProgress = true;
      this.computationProgressValue = 0;

      const data = Array.from(this.worksheetData.values()).map(
        (entry) => entry.value
      );
      this.actionButtonConfigList[0] = this.stopPredictionActionButtonConfig;

      this.changeDetectorRef.detectChanges();

      const scheduledPredictionResult = await firstValueFrom(
        this.predictionService
          .schedulePrediction(data, this.trainingConfig!)
          .pipe(defaultIfEmpty(null))
      );

      if (scheduledPredictionResult?.jobId != null) {
        this.observePredictionProgress(scheduledPredictionResult.jobId);
        this.scheduledPredictionJobId = scheduledPredictionResult?.jobId ?? '';
      } else {
        this.alertService.showErrorSnackBar(
          'Starting of prediction has occurred an error. JobId is not specified.'
        );
      }
    } catch (error: unknown) {
      this.clearComputationProgress(true);

      if (TypeHelper.isUnknownAnObject(error, 'message')) {
        this.alertService.showErrorSnackBar(error.message);
      } else {
        this.alertService.showErrorSnackBar(
          'Unrecognized error occured during forecast generation'
        );
      }
    }

    this.changeDetectorRef.detectChanges();
  }

  async savePredictionResults(): Promise<void> {
    const selectedWorksheetName = this.userWorksheets.find(
      ({ isSelected }) => isSelected
    )?.name;

    if (!selectedWorksheetName) {
      this.alertService.showErrorSnackBar(
        'Error occure during saving. No worksheet selected.'
      );
      return;
    }

    if (this.fileSaveConfig) {
      await this.fileInteractionService.tryToWriteFile(
        this.worksheetData,
        this.fileSaveConfig.preferredExtension,
        selectedWorksheetName
      );
    }
  }

  generateRandomData(): void {
    const worksheetData: Array<[string, WorksheetRowData]> = Array(24)
      .fill(0)
      .map((_, i) => {
        const utcFullYear = new Date().getUTCFullYear() - (i < 12 ? 1 : 0);
        const label =
          new Date(0, i).toLocaleString('en-US', { month: '2-digit' }) +
          ' / ' +
          utcFullYear;
        return [
          label,
          {
            label,
            value: Math.ceil((Math.random() + 10) * 500),
          },
        ];
      });

    this.store.dispatch(
      seriesDataActions.update({
        seriesData: new Map(worksheetData),
        eventSource: 'randomized',
      })
    );
  }

  performUndo(): void {
    const undoAction = this.undoActions.pop();

    if (!undoAction || !this.worksheetData.size) {
      return;
    }

    this.redoActions.push({
      value: { seriesData: structuredClone(this.worksheetData) },
    });
    this.store.dispatch(
      seriesDataActions.update({
        seriesData: undoAction.value.seriesData,
        eventSource: 'undo',
      })
    );
  }

  performRedo(): void {
    const redoAction = this.redoActions.pop();

    if (!redoAction || !this.worksheetData.size) {
      return;
    }

    this.undoActions.push({
      value: { seriesData: structuredClone(this.worksheetData) },
    });
    this.store.dispatch(
      seriesDataActions.update({
        seriesData: redoAction.value.seriesData,
        eventSource: 'redo',
      })
    );
  }

  setEditingWorksheetNameState(isEditing = true): void {
    this.isEditingWorksheetName = isEditing;
    if (isEditing) {
      setTimeout(() => {
        const worksheetNameInput = this.worksheetNameInput();
        if (TypeHelper.isUnknownAnObject(worksheetNameInput, 'nativeElement')) {
          worksheetNameInput.nativeElement.focus();
          worksheetNameInput.nativeElement.select();
        }
      });
    }
    this.changeDetectorRef.detectChanges();
  }

  submitWorksheetTitle(worksheetInputValue: string, worksheetId: string): void {
    if (worksheetInputValue) {
      this.restService.updateSheet(worksheetId, worksheetInputValue);
      this.changeDetectorRef.detectChanges();
    }

    this.setEditingWorksheetNameState(false);
  }

  setFileSaveConfig(fileSaveConfig: FileSave): void {
    this.fileSaveConfig = fileSaveConfig;
  }

  setTrainingConfig(trainingConfig: TrainingConfig): void {
    this.trainingConfig = trainingConfig;
  }

  displayInteractionModal(
    $event: DisplayConfigModal,
    templateRef: TemplateRef<any>
  ): void {
    this.lastPerformedUserAction = $event;

    const interactionModalRef = this.matDialog.open(GenericModalComponent, {
      width: '100%',
      height: '100%',
      enterAnimationDuration: 200,
      exitAnimationDuration: 300,
      data: {
        templateRef,
      },
    });

    interactionModalRef
      .afterClosed()
      .pipe(take(1))
      .subscribe(() => {
        this.lastPerformedUserAction = undefined;
        this.changeDetectorRef.detectChanges();
      });
  }

  addNewSheet($event: Event): void {
    $event.stopPropagation();
    this.userWorksheets.push({
      id: WorkspaceComponent.PLACEHOLDER_WORKSHEET_NAME,
      name: WorkspaceComponent.PLACEHOLDER_WORKSHEET_NAME,
    });
  }

  private observeWorksheetData(): void {
    this.store
      .select(selectSeriesData)
      .subscribe(({ seriesData, eventSource }) => {
        if (
          this.worksheetData.size &&
          eventSource !== 'undo' &&
          eventSource !== 'redo'
        ) {
          if (
            this.undoActions.length <
            WorkspaceComponent.UNDO_REDO_LENGTH_THRESHOLD
          ) {
            this.undoActions.push({
              value: {
                seriesData: this.worksheetData,
              },
            });
          }
        }
        this.worksheetData = seriesData;
        this.canStartPrediction =
          this.worksheetData.size > WorkspaceComponent.MINIMAL_SEQUENCE_LENGTH;
        this.canSaveResults = this.worksheetData.size > 0;

        this.generatePredictionTooltip = this.canStartPrediction
          ? ''
          : 'Cannot start prediction: provided sequence length is less that ' +
            WorkspaceComponent.MINIMAL_SEQUENCE_LENGTH;

        this.changeDetectorRef.detectChanges();
      });
  }

  private applyGeneratedPrediction(generatedPrediction: Array<number>): void {
    const worksheetData = structuredClone(this.worksheetData);

    for (let i = 0; i < generatedPrediction.length; i++) {
      worksheetData.set(`Predicted No ${this.worksheetData.size + i}`, {
        value: parseInt(generatedPrediction[i] as any),
        label: `Predicted No ${this.worksheetData.size + i}`,
        isPredicted: true,
      });
    }

    this.store.dispatch(
      seriesDataActions.update({
        seriesData: worksheetData,
        eventSource: 'predicted',
      })
    );
  }

  private observeSidebarConfigChanged(): void {
    this.store
      .select(selectSidebarConfig)
      .pipe(takeUntilDestroyed(this.#destroyRef))
      .subscribe(({ sidebarConfig }) => {
        if (sidebarConfig.fileSave) {
          this.setFileSaveConfig(sidebarConfig.fileSave);
        }

        if (sidebarConfig.trainingConfig) {
          this.setTrainingConfig(sidebarConfig.trainingConfig);
        }

        this.changeDetectorRef.detectChanges();
      });
  }

  private onResizeObserverCb(entries: Array<ResizeObserverEntry>): void {
    const firstEntry = entries[0];
    if (!firstEntry) {
      return;
    }

    const { width: bodyWidth } = firstEntry.contentRect;

    this.updateChartSubject.next({
      shouldAxesBeVisible:
        bodyWidth > WorkspaceComponent.CHART_AXES_HIDE_THRESHOLD_PX,
    });
    this.changeDetectorRef.detectChanges();
  }

  private observeCachedTrainConfigOptions(): void {
    this.activatedRoute.data.subscribe((data) => {
      this.cachedTrainConfigOpts = data['cachedTrainConfig'];
    });
  }

  private observePredictionProgress(jobId: string): void {
    const computationCompleted$ = new Subject<void>();
    this.isPredictionInProgress = true;
    this.computationProgressBarMode = 'determinate';

    this.predictionService
      .observePredictionProgress(jobId)
      .pipe(
        filter(Boolean),
        takeUntil(merge(computationCompleted$, this.requestCancelled$))
      )
      .subscribe(({ progress, result }) => {
        this.computationProgressValue = progress;
        if (progress === WorkspaceComponent.PREDICTION_COMPLETED_VALUE) {
          this.isPredictionInProgress = false;
          this.actionButtonConfigList[0] =
            this.generatePredictionActionButtonConfig;
          if (result?.length) {
            this.applyGeneratedPrediction(result);
          } else {
            this.alertService.showErrorSnackBar(
              'Model returned no result. Try a smaller learning rate.'
            );
          }
          computationCompleted$.next();
        }
        this.changeDetectorRef.detectChanges();
      });
  }

  private observeComputationStopRequested(): void {
    this.requestCancelled$
      .pipe(
        takeUntilDestroyed(this.#destroyRef),
        switchMap(() =>
          this.predictionService.stopPrediction(
            String(this.scheduledPredictionJobId)
          )
        )
      )
      .subscribe(() => {
        this.clearComputationProgress();
      });
  }

  private clearComputationProgress(didFail = false): void {
    this.actionButtonConfigList[0] = this.generatePredictionActionButtonConfig;
    this.computationProgressValue = didFail ? 100 : 0;
    this.isPredictionInProgress = false;
    this.computationProgressBarMode = 'determinate';
    this.scheduledPredictionJobId = '';

    if (didFail) {
      this.lastPredictionFailed = true;
    }

    this.changeDetectorRef.detectChanges();
  }

  private observeUserWorksheets(): void {
    let docIdFromLS = this.localStorageService.getItem('docId');
    if (!docIdFromLS) {
      docIdFromLS = 'test-doc-id';
      this.localStorageService.setItem('docId', docIdFromLS);
    }

    this.restService
      .fetchAllUserSheets(
        this.authService.getLoggedUserProperty('id') ?? 'test-user-id',
        docIdFromLS
      )
      // The data table lives in a worksheet tab, so without the API one is
      // still needed
      .pipe(
        catchError(() =>
          of([
            {
              id: WorkspaceComponent.PLACEHOLDER_WORKSHEET_NAME,
              name: WorkspaceComponent.PLACEHOLDER_WORKSHEET_NAME,
            },
          ])
        )
      )
      .subscribe((worksheets) => {
        this.userWorksheets = worksheets;
        this.changeDetectorRef.detectChanges();
      });
  }
}
