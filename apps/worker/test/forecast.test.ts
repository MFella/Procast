import assert from 'node:assert/strict';
import { test } from 'node:test';
import { forecast } from '../src/forecast.ts';
import { ForecastError, type ForecastInput } from '../src/job.ts';

const input: ForecastInput = {
  data: Array.from({ length: 30 }, (_, i) => 100 + i),
  trainingConfig: {
    basicLayer: 'gru',
    helpLayer: 'dropout',
    lossFn: 'meanSquaredError',
    optimizer: 'adam',
    learningRate: 0.01,
  },
};

test('predicts two finite values, also on a second run', async () => {
  for (let run = 0; run < 2; run++) {
    const result = await forecast(input, { epochs: 2 });
    assert.equal(result.length, 2);
    assert.ok(result.every(Number.isFinite));
  }
});

test('rejects a series that is too short', async () => {
  await assert.rejects(
    forecast({ ...input, data: [1, 2, 3] }),
    ForecastError
  );
});

test('gives up when the time limit passes', async () => {
  await assert.rejects(forecast(input, { timeLimitMs: -1 }), /too long/);
});
