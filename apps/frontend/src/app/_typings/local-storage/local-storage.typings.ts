import { ChartType } from 'chart.js';
import {
  BasicLayer,
  HelpLayer,
  LossFn,
  Optimizer,
  PreferredExtension,
} from '../workspace/sidebar-config.typings';

type ForecastConfigMappings = {
  basicLayer: BasicLayer;
  helpLayer: HelpLayer;
  lossFn: LossFn;
  optimizer: Optimizer;
  learningRate: number;
};

type ChartConfigMappings = {
  showLegend: boolean;
  chartType: ChartType;
};

type DownloadConfigMappings = {
  preferredExtension: PreferredExtension;
};

type UserAuthConfig = {
  userStringified: string;
  docId: string;
};

export type LocalStorageMappings = ForecastConfigMappings &
  ChartConfigMappings &
  DownloadConfigMappings &
  UserAuthConfig;
