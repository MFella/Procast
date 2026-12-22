import {
  Component,
  DestroyRef,
  inject,
  input,
  Input,
  viewChild,
  ChangeDetectionStrategy
} from '@angular/core';

import { BaseChartDirective } from 'ng2-charts';
import {
  ChartConfiguration,
  ChartData,
  ChartOptions,
  ChartType,
  Point,
} from 'chart.js';
import { Subject } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  selectSeriesData,
  selectSidebarConfig,
} from '../architecture/selectors';
import { Store } from '@ngrx/store';

const isPredicted = (ctx: any, value: any) => {
  return ctx.p0?.raw?.isPredicted || ctx.p1?.raw?.isPredicted
    ? value
    : undefined;
};

@Component({
  selector: 'app-chart',
  imports: [BaseChartDirective],
  templateUrl: './chart.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './chart.component.scss',
})
export class ChartComponent {
  @Input({ required: true }) updateChartSubject!: Subject<{
    shouldAxesBeVisible: boolean;
  } | void>;

  type: ChartType = 'line';

  private chartComponent = viewChild.required(BaseChartDirective);
  private readonly store = inject(Store);

  readonly #destroyRef = inject(DestroyRef);

  options: ChartOptions<ChartType> = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        ticks: {
          display: true,
        },
      },
      x: {
        ticks: {
          display: true,
        },
      },
    },
    animations: {
      tension: {
        duration: 1000,
        easing: 'linear',
        from: 0.1,
        to: 0,
        loop: true,
      },
    },
  };

  legend = true;

  data: ChartConfiguration<'line'>['data'] = {
    labels: ['January', 'February', 'March', 'April', 'May', 'June', 'July'],
    datasets: [
      {
        data: [65, 59, NaN, 81, 56, NaN, 72],
        label: 'Untitled',
        fill: true,
        tension: 0.2,
        borderColor: 'blue',
        segment: {
          borderColor: (ctx: any) =>
            isPredicted(ctx, [10, 10]) ? 'gray' : 'blue',
          borderDash: (ctx: any) => isPredicted(ctx, [10, 10]),
          backgroundColor: (ctx: any) =>
            isPredicted(ctx, [10, 10])
              ? 'rgba(266, 232, 240, .4)'
              : 'rgba(224, 242, 254, .6)',
        },
        spanGaps: true,
      },
    ],
  };

  ngOnInit(): void {
    this.observeChartUpdate();
    this.observeChartConfig();
    this.observeWorksheetData();
  }

  private observeChartUpdate(): void {
    this.updateChartSubject
      .pipe(takeUntilDestroyed(this.#destroyRef))
      .subscribe((updateData) => {
        const shouldUpdateTicksDisplay =
          updateData &&
          'shouldAxesBeVisibile' in updateData &&
          this.options.scales?.['x']?.['ticks']?.['display'] !==
            updateData.shouldAxesBeVisible &&
          this.options.scales?.['y']?.['ticks']?.['display'] !==
            updateData.shouldAxesBeVisible;

        if (shouldUpdateTicksDisplay) {
          this.options = {
            ...this.options,
            scales: {
              x: {
                ticks: {
                  display: updateData.shouldAxesBeVisible,
                },
              },
              y: {
                ticks: {
                  display: updateData.shouldAxesBeVisible,
                },
              },
            },
          };
        }
        this.chartComponent().chart?.update();
      });
  }

  private observeChartConfig(): void {
    this.store
      .select(selectSidebarConfig)
      .pipe(takeUntilDestroyed(this.#destroyRef))
      .subscribe(({ sidebarConfig }) => {
        if (sidebarConfig.chartConfig) {
          this.type = sidebarConfig.chartConfig.chartType;
          this.legend = sidebarConfig.chartConfig.showLegend;
        }
      });
  }

  private observeWorksheetData(): void {
    this.store
      .select(selectSeriesData)
      .pipe(takeUntilDestroyed(this.#destroyRef))
      .subscribe(({ seriesData }) => {
        this.data.labels = Array.from(seriesData.values()).map(
          (worksheetRowData) => worksheetRowData.label
        );
        this.data.datasets[0].data = Array.from(seriesData.values()).map(
          (worksheetRowData, index) => ({
            x: index,
            y: worksheetRowData.value,
            isPredicted: worksheetRowData.isPredicted,
          })
        );
        this.chartComponent().chart?.update();
      });
  }
}
