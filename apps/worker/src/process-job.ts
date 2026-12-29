import { ForecastError, type ForecastInput, type JobStore } from './job.ts';

export interface ProcessOptions {
  store: JobStore;
  forecast: (input: ForecastInput) => Promise<number[]>;
  /** Unique per invocation */
  owner: string;
  leaseMs: number;
}

/**
 * Runs one job from the queue. SQS delivers at least once, so the same job
 * can arrive twice. Returning removes the message, throwing retries it.
 */
export async function processJob(
  jobId: string,
  { store, forecast, owner, leaseMs }: ProcessOptions
): Promise<void> {
  const claim = await store.claim(jobId, owner, leaseMs);
  if (claim.kind === 'settled') {
    return;
  }
  // Keep the message: if the other invocation dies, this one takes over
  if (claim.kind === 'busy') {
    throw new Error(`Job ${jobId} is being processed`);
  }

  let result: number[];
  try {
    result = await forecast(claim.input);
  } catch (error) {
    if (!(error instanceof ForecastError)) {
      throw error;
    }
    await store.fail(jobId, owner, error.message);
    return;
  }
  await store.complete(jobId, owner, result);
}
