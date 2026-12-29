import './tfjs-node-polyfill.ts';
import tf from '@tensorflow/tfjs-node';
import { ForecastError, type ForecastInput } from './job.ts';

export const HISTORY_LENGTH = 24;
export const HORIZON = 2;
const WINDOW = 12;
const EPOCHS = 100;
const UNITS = 50;
const DROPOUT_RATE = 0.2;
const MOMENTUM = 0.9;

/** Trains a model on the last points of the series and predicts the next ones */
export async function forecast(
  { data, trainingConfig }: ForecastInput,
  { timeLimitMs = 120_000, epochs = EPOCHS } = {}
): Promise<number[]> {
  const history = data.slice(-HISTORY_LENGTH);
  if (history.length < HISTORY_LENGTH) {
    throw new ForecastError(`At least ${HISTORY_LENGTH} points are needed`);
  }

  // Neural nets train poorly on raw values, so scale the series to 0..1
  const min = Math.min(...history);
  const range = Math.max(...history) - min || 1;
  const scaled = history.map((value) => (value - min) / range);

  const inputs: number[][][] = [];
  const outputs: number[][] = [];
  for (let i = 0; i + WINDOW + HORIZON <= scaled.length; i++) {
    inputs.push(scaled.slice(i, i + WINDOW).map((value) => [value]));
    outputs.push(scaled.slice(i + WINDOW, i + WINDOW + HORIZON));
  }

  // Frees the tensors and layer names, a warm Lambda runs many jobs
  tf.disposeVariables();
  const x = tf.tensor3d(inputs);
  const y = tf.tensor2d(outputs);
  const last = tf.tensor3d([scaled.slice(-WINDOW).map((value) => [value])]);
  const model = createModel(trainingConfig);
  try {
    const deadline = Date.now() + timeLimitMs;
    let timedOut = false;
    await model.fit(x, y, {
      epochs,
      batchSize: 1,
      verbose: 0,
      callbacks: {
        // Stop by ourselves: a Lambda timeout would leave the job "running"
        onBatchEnd: async () => {
          if (Date.now() > deadline) {
            timedOut = true;
            model.stopTraining = true;
          }
        },
      },
    });
    if (timedOut) {
      throw new ForecastError('Training took too long');
    }

    const prediction = model.predict(last) as tf.Tensor;
    const result = Array.from(prediction.dataSync()).map(
      (value) => value * range + min
    );
    prediction.dispose();
    if (!result.every(Number.isFinite)) {
      throw new ForecastError(
        'Model returned no result. Try a smaller learning rate.'
      );
    }
    return result;
  } finally {
    tf.dispose([x, y, last]);
    model.dispose();
  }
}

function createModel({
  basicLayer,
  helpLayer,
  lossFn,
  optimizer,
  learningRate,
}: ForecastInput['trainingConfig']): tf.Sequential {
  const model = tf.sequential();
  model.add(
    tf.layers[basicLayer]({ units: UNITS, inputShape: [WINDOW, 1] })
  );
  model.add(tf.layers[helpLayer]({ rate: DROPOUT_RATE }));
  model.add(tf.layers.dense({ units: HORIZON }));
  model.compile({
    loss: tf.losses[lossFn],
    optimizer:
      optimizer === 'momentum'
        ? tf.train.momentum(learningRate, MOMENTUM)
        : tf.train[optimizer](learningRate),
  });
  return model;
}
