import * as cdk from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { BudgetStack } from '../lib/budget-stack.ts';
import { FrontendStack } from '../lib/frontend-stack.ts';
import { PipelineStack } from '../lib/pipeline-stack.ts';

test('the budget is 5 USD per month', () => {
  const stack = new BudgetStack(new cdk.App(), 'Budget');

  Template.fromStack(stack).hasResourceProperties('AWS::Budgets::Budget', {
    Budget: Match.objectLike({
      TimeUnit: 'MONTHLY',
      BudgetLimit: { Amount: 5, Unit: 'USD' },
    }),
  });
});

test('the site bucket is private and served through OAC', () => {
  const assetPath = mkdtempSync(join(tmpdir(), 'site-'));
  writeFileSync(join(assetPath, 'index.html'), '<html></html>');
  const stack = new FrontendStack(new cdk.App(), 'Frontend', { assetPath });
  const template = Template.fromStack(stack);

  template.hasResourceProperties('AWS::S3::Bucket', {
    PublicAccessBlockConfiguration: {
      BlockPublicAcls: true,
      BlockPublicPolicy: true,
      IgnorePublicAcls: true,
      RestrictPublicBuckets: true,
    },
  });
  template.resourceCountIs('AWS::CloudFront::OriginAccessControl', 1);
});

function pipeline(): Template {
  const workerPath = mkdtempSync(join(tmpdir(), 'worker-'));
  writeFileSync(join(workerPath, 'Dockerfile'), 'FROM scratch');
  return Template.fromStack(
    new PipelineStack(new cdk.App(), 'Pipeline', { workerPath })
  );
}

test('a job that keeps failing ends in the dead-letter queue', () => {
  const template = pipeline();

  template.hasResourceProperties('AWS::SQS::Queue', {
    VisibilityTimeout: 900,
    RedrivePolicy: Match.objectLike({ maxReceiveCount: 3 }),
  });
  template.resourceCountIs('AWS::CloudWatch::Alarm', 1);
});

test('at most two workers run at once', () => {
  pipeline().hasResourceProperties('AWS::Lambda::EventSourceMapping', {
    BatchSize: 1,
    ScalingConfig: { MaximumConcurrency: 2 },
  });
});

test('the worker can only update items in the table', () => {
  const policies = pipeline().findResources('AWS::IAM::Policy');
  const actions = Object.values(policies)
    .flatMap((policy) => policy['Properties'].PolicyDocument.Statement)
    .flatMap((statement) => statement.Action)
    .filter((action) => action.startsWith('dynamodb:'));

  assert.deepEqual(actions, ['dynamodb:UpdateItem']);
});
