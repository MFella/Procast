import {
  ConditionalCheckFailedException,
  DynamoDBClient,
} from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { unmarshall } from '@aws-sdk/util-dynamodb';
import type { ClaimResult, JobStore } from './job.ts';

export class DynamoJobStore implements JobStore {
  private readonly tableName: string;
  private readonly client: DynamoDBDocumentClient;

  constructor(
    tableName: string,
    client = DynamoDBDocumentClient.from(new DynamoDBClient({}))
  ) {
    this.tableName = tableName;
    this.client = client;
  }

  async claim(
    jobId: string,
    owner: string,
    leaseMs: number
  ): Promise<ClaimResult> {
    const now = Date.now();
    try {
      const { Attributes } = await this.client.send(
        new UpdateCommand({
          TableName: this.tableName,
          Key: { jobId },
          UpdateExpression:
            'SET #status = :running, leaseOwner = :owner, leaseUntil = :until',
          ConditionExpression:
            '#status = :queued OR (#status = :running AND leaseUntil < :now)',
          ExpressionAttributeNames: { '#status': 'status' },
          ExpressionAttributeValues: {
            ':queued': 'queued',
            ':running': 'running',
            ':owner': owner,
            ':now': now,
            ':until': now + leaseMs,
          },
          ReturnValues: 'ALL_NEW',
          ReturnValuesOnConditionCheckFailure: 'ALL_OLD',
        })
      );
      return {
        kind: 'claimed',
        input: {
          data: Attributes?.['data'],
          trainingConfig: Attributes?.['trainingConfig'],
        },
      };
    } catch (error) {
      if (!(error instanceof ConditionalCheckFailedException)) {
        throw error;
      }
      const current = error.Item && unmarshall(error.Item);
      return { kind: current?.['status'] === 'running' ? 'busy' : 'settled' };
    }
  }

  async complete(
    jobId: string,
    owner: string,
    result: number[]
  ): Promise<void> {
    await this.finish(jobId, owner, 'done', 'result', result);
  }

  async fail(jobId: string, owner: string, reason: string): Promise<void> {
    await this.finish(jobId, owner, 'failed', 'error', reason);
  }

  private async finish(
    jobId: string,
    owner: string,
    status: 'done' | 'failed',
    field: 'result' | 'error',
    value: unknown
  ): Promise<void> {
    try {
      await this.client.send(
        new UpdateCommand({
          TableName: this.tableName,
          Key: { jobId },
          UpdateExpression: 'SET #status = :status, #field = :value',
          // A worker that lost its lease must not overwrite the new owner
          ConditionExpression: 'leaseOwner = :owner',
          ExpressionAttributeNames: { '#status': 'status', '#field': field },
          ExpressionAttributeValues: {
            ':status': status,
            ':value': value,
            ':owner': owner,
          },
        })
      );
    } catch (error) {
      if (!(error instanceof ConditionalCheckFailedException)) {
        throw error;
      }
    }
  }
}
