import * as cdk from 'aws-cdk-lib';
import { fileURLToPath } from 'node:url';
import { BudgetStack } from '../lib/budget-stack.ts';
import { FrontendStack } from '../lib/frontend-stack.ts';
import { PipelineStack } from '../lib/pipeline-stack.ts';

const app = new cdk.App();
const env = {
  account: process.env['CDK_DEFAULT_ACCOUNT'],
  region: 'eu-central-1',
};

new BudgetStack(app, 'ProcastBudget', { env });

new PipelineStack(app, 'ProcastPipeline', {
  env,
  workerPath: fileURLToPath(new URL('../../apps/worker', import.meta.url)),
});

new FrontendStack(app, 'ProcastFrontend', {
  env,
  assetPath: fileURLToPath(
    new URL('../../dist/apps/frontend/browser', import.meta.url)
  ),
});
