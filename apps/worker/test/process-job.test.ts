import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  ForecastError,
  type ClaimResult,
  type ForecastInput,
  type JobStore,
} from '../src/job.ts';
import { processJob } from '../src/process-job.ts';

const input: ForecastInput = {
  data: [1, 2, 3],
  trainingConfig: {
    basicLayer: 'gru',
    helpLayer: 'dropout',
    lossFn: 'meanSquaredError',
    optimizer: 'adam',
    learningRate: 0.01,
  },
};

function setup(claim: ClaimResult, forecast = async () => [4, 5]) {
  const calls: unknown[][] = [];
  const store: JobStore = {
    claim: async () => claim,
    complete: async (...args) => void calls.push(['complete', ...args]),
    fail: async (...args) => void calls.push(['fail', ...args]),
  };
  const run = () =>
    processJob('job', { store, forecast, owner: 'me', leaseMs: 1000 });
  return { calls, run };
}

test('stores the result of a claimed job', async () => {
  const { calls, run } = setup({ kind: 'claimed', input });
  await run();
  assert.deepEqual(calls, [['complete', 'job', 'me', [4, 5]]]);
});

test('a second delivery of a finished job does nothing', async () => {
  const { calls, run } = setup({ kind: 'settled' }, async () =>
    assert.fail('must not train again')
  );
  await run();
  assert.deepEqual(calls, []);
});

test('a job held by another invocation goes back to the queue', async () => {
  const { calls, run } = setup({ kind: 'busy' });
  await assert.rejects(run);
  assert.deepEqual(calls, []);
});

test('a forecast error fails the job without a retry', async () => {
  const { calls, run } = setup({ kind: 'claimed', input }, async () => {
    throw new ForecastError('too short');
  });
  await run();
  assert.deepEqual(calls, [['fail', 'job', 'me', 'too short']]);
});

test('an unexpected error is retried', async () => {
  const { calls, run } = setup({ kind: 'claimed', input }, async () => {
    throw new Error('out of memory');
  });
  await assert.rejects(run, /out of memory/);
  assert.deepEqual(calls, []);
});
