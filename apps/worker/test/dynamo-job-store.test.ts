import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import { DynamoJobStore } from '../src/dynamo-job-store.ts';

function storeRejecting(status?: string) {
  const error = new ConditionalCheckFailedException({
    message: 'failed',
    $metadata: {},
  });
  error.Item = status ? { status: { S: status } } : undefined;
  const client = {
    send: async () => {
      throw error;
    },
  };
  return new DynamoJobStore('jobs', client as never);
}

test('tells a running job apart from a settled or missing one', async () => {
  for (const [status, kind] of [
    ['running', 'busy'],
    ['done', 'settled'],
    ['failed', 'settled'],
    [undefined, 'settled'],
  ]) {
    const claim = await storeRejecting(status).claim('job', 'me', 1000);
    assert.equal(claim.kind, kind, String(status));
  }
});

test('a worker that lost its lease does not fail', async () => {
  await storeRejecting('running').complete('job', 'old owner', [1, 2]);
});
