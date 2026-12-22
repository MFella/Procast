import * as cdk from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { BudgetStack } from '../lib/budget-stack.ts';
import { FrontendStack } from '../lib/frontend-stack.ts';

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
