import * as cdk from 'aws-cdk-lib';
import { CfnBudget } from 'aws-cdk-lib/aws-budgets';
import type { Construct } from 'constructs';

const MONTHLY_LIMIT_USD = 5;

export class BudgetStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // Passed at first deploy, so the address never lands in the repo
    const email = new cdk.CfnParameter(this, 'BudgetEmail', {
      type: 'String',
      description: 'E-mail address for budget alerts',
    });

    const notify = (
      notificationType: 'ACTUAL' | 'FORECASTED',
      threshold: number
    ): CfnBudget.NotificationWithSubscribersProperty => ({
      notification: {
        notificationType,
        threshold,
        comparisonOperator: 'GREATER_THAN',
        thresholdType: 'PERCENTAGE',
      },
      subscribers: [
        { subscriptionType: 'EMAIL', address: email.valueAsString },
      ],
    });

    new CfnBudget(this, 'MonthlyBudget', {
      budget: {
        budgetName: 'procast-monthly',
        budgetType: 'COST',
        timeUnit: 'MONTHLY',
        budgetLimit: { amount: MONTHLY_LIMIT_USD, unit: 'USD' },
        // Without this, free-tier credits would hide the real spend
        costTypes: { includeCredit: false, includeRefund: false },
      },
      notificationsWithSubscribers: [
        notify('ACTUAL', 80),
        notify('FORECASTED', 100),
      ],
    });
  }
}
