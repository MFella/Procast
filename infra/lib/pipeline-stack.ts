import * as cdk from 'aws-cdk-lib';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import * as actions from 'aws-cdk-lib/aws-cloudwatch-actions';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { SqsEventSource } from 'aws-cdk-lib/aws-lambda-event-sources';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as sns from 'aws-cdk-lib/aws-sns';
import * as subscriptions from 'aws-cdk-lib/aws-sns-subscriptions';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import type { Construct } from 'constructs';

export interface PipelineStackProps extends cdk.StackProps {
  /** Directory with the worker Dockerfile */
  workerPath: string;
}

const WORKER_TIMEOUT = cdk.Duration.seconds(150);

export class PipelineStack extends cdk.Stack {
  readonly table: dynamodb.TableV2;
  readonly queue: sqs.Queue;

  constructor(scope: Construct, id: string, props: PipelineStackProps) {
    super(scope, id, props);

    this.table = new dynamodb.TableV2(this, 'Jobs', {
      partitionKey: { name: 'jobId', type: dynamodb.AttributeType.STRING },
      timeToLiveAttribute: 'expiresAt',
      // Jobs live for 7 days, nothing here is worth keeping
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const deadLetters = new sqs.Queue(this, 'DeadLetters', {
      retentionPeriod: cdk.Duration.days(14),
      enforceSSL: true,
    });
    this.queue = new sqs.Queue(this, 'Queue', {
      // AWS recommends six times the function timeout
      visibilityTimeout: cdk.Duration.seconds(WORKER_TIMEOUT.toSeconds() * 6),
      deadLetterQueue: { queue: deadLetters, maxReceiveCount: 3 },
      enforceSSL: true,
    });

    const worker = new lambda.DockerImageFunction(this, 'Worker', {
      code: lambda.DockerImageCode.fromImageAsset(props.workerPath),
      architecture: lambda.Architecture.X86_64,
      memorySize: 2048,
      timeout: WORKER_TIMEOUT,
      environment: { TABLE_NAME: this.table.tableName },
      logGroup: new logs.LogGroup(this, 'WorkerLogs', {
        retention: logs.RetentionDays.ONE_WEEK,
        removalPolicy: cdk.RemovalPolicy.DESTROY,
      }),
    });
    // The worker only updates jobs that the API has created
    this.table.grant(worker, 'dynamodb:UpdateItem');
    worker.addEventSource(
      new SqsEventSource(this.queue, { batchSize: 1, maxConcurrency: 2 })
    );

    // Passed at first deploy, so the address never lands in the repo
    const email = new cdk.CfnParameter(this, 'AlarmEmail', {
      type: 'String',
      description: 'E-mail address for alarms',
    });
    const alarms = new sns.Topic(this, 'Alarms');
    alarms.addSubscription(
      new subscriptions.EmailSubscription(email.valueAsString)
    );

    new cloudwatch.Alarm(this, 'DeadLettersAlarm', {
      alarmDescription:
        'A forecast job failed three times and waits in the dead-letter queue',
      metric: deadLetters.metricApproximateNumberOfMessagesVisible({
        period: cdk.Duration.minutes(5),
      }),
      threshold: 1,
      evaluationPeriods: 1,
      comparisonOperator:
        cloudwatch.ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
      treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
    }).addAlarmAction(new actions.SnsAction(alarms));
  }
}
