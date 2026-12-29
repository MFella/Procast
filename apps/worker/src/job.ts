export interface TrainingConfig {
  basicLayer: 'lstm' | 'gru' | 'simpleRNN';
  helpLayer: 'dropout' | 'batchNormalization';
  lossFn: 'meanSquaredError' | 'absoluteDifference' | 'huberLoss';
  optimizer:
    | 'sgd'
    | 'momentum'
    | 'adagrad'
    | 'adadelta'
    | 'adam'
    | 'adamax'
    | 'rmsprop';
  learningRate: number;
}

export interface ForecastInput {
  data: number[];
  trainingConfig: TrainingConfig;
}

export type ClaimResult =
  /** This invocation now owns the job */
  | { kind: 'claimed'; input: ForecastInput }
  /** Another invocation holds a live lease */
  | { kind: 'busy' }
  /** Finished, failed or expired: nothing left to do */
  | { kind: 'settled' };

export interface JobStore {
  claim(jobId: string, owner: string, leaseMs: number): Promise<ClaimResult>;
  complete(jobId: string, owner: string, result: number[]): Promise<void>;
  fail(jobId: string, owner: string, reason: string): Promise<void>;
}

/** An error that a retry cannot fix */
export class ForecastError extends Error {}
