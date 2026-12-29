import { DynamoJobStore } from './dynamo-job-store.ts';
import { forecast } from './forecast.ts';
import { processJob } from './process-job.ts';

const store = new DynamoJobStore(process.env['TABLE_NAME'] as string);

interface SqsEvent {
  Records: { body: string }[];
}

interface Context {
  awsRequestId: string;
  getRemainingTimeInMillis(): number;
}

export async function handler(
  event: SqsEvent,
  context: Context
): Promise<void> {
  // The queue is configured with a batch size of 1
  for (const record of event.Records) {
    const { jobId } = JSON.parse(record.body);
    await processJob(jobId, {
      store,
      forecast,
      owner: context.awsRequestId,
      leaseMs: context.getRemainingTimeInMillis(),
    });
  }
}
