# Procast – AWS plan

Goal: show real AWS skills (after DVA-C02) on this project. Only list on the portfolio what is actually deployed.
Terms: `GLOSSARY.md`. Decisions: `docs/adr/`.

## Stage 0 – clean start

- [x] Uncommitted multiple-sheets work committed (branch `multiple-sheets-feature`)
- [x] One package manager (pnpm) and a green CI (lint, test, build; e2e comes with the experiment UI)
- [x] App runs locally (MongoDB in Docker: the Atlas cluster in `.env` no longer exists)
- [x] Upgrade libraries: Angular 22, Nx 23, NgRx 22, Jest 30, TypeScript 6; Node 24 (CI and `engines`). NestJS 10 stays: it goes away with Mongo and BullMQ in Stage 2
- `@tensorflow/tfjs-node` 4.22 breaks on Node 23+ (`util.isNullOrUndefined` was removed); `apps/backend/src/tfjs-node-polyfill.ts` patches it. Checked on Windows only: repeat in the Lambda container (Stage 2), fall back to a Node 22 image if it fails
- Angular 22 defaults to OnPush; the migration kept `Eager` and the lint rule is off until the UI rework

## Stage 1 – foundation

- [x] CDK in TypeScript, `infra/`, region `eu-central-1` (needs Node 24; `pnpm nx run infra:synth`)
- [x] AWS Budgets alert (5 USD / month)
- [x] Frontend: static build, private S3 bucket + CloudFront (OAC): https://d9dkujw9n6yby.cloudfront.net (no backend until Stage 2)

## Stage 2 – forecast pipeline (main feature)

Only as much frontend as needed for Generate to work on the deployed site.

- [x] Measure the size of the TensorFlow package, confirm ADR 0002: 685 MB of `node_modules`, training works on `lambda/nodejs:24` (x86_64) with the polyfill, so Node 24 stays
- [ ] API: NestJS in one Lambda behind an HTTP API
- [ ] SQS + dead-letter queue, worker Lambda (container image)
- [ ] DynamoDB for jobs and results, TTL 7 days
- [ ] Idempotent worker: SQS can deliver a message twice (conditional write on the job state)
- [ ] Failure handling: alarm on the dead-letter queue, redrive, short description in the README
- [ ] Least-privilege IAM for each function, checked by CDK tests
- [ ] The API is public from this stage: throttling, Series length limit, worker maximum concurrency (2)
- [ ] Sheets stay in the browser; remove Redis/BullMQ, gRPC, MongoDB and unused S3 code

## Stage 3 – delivery and observability

- [ ] GitHub Actions deploy with OIDC
- [ ] CloudWatch alarms and dashboard, X-Ray tracing
- [ ] Canary deployment (CodeDeploy) with automatic rollback on alarm
- [ ] Numbers for the README: cost of one Forecast, cold start, p95, a small load test

## Stage 4 – experiment UI and public demo

- [ ] Model Error compared with the Baseline, both shown in the UI
- [ ] Experiment UI and new training parameters (see below)
- [ ] Demo Series, no account needed

### Experiment UI (agreed 2026-12-17)

Audience: ML students who experiment with parameters. Jargon stays, each term gets an English tooltip (what it is, what happens when raised). Desktop only.

- Layout: parameters in a full-height right panel, two columns, Generate pinned at the bottom. Left: Forecast chart and loss curve as tabs; below, the Run history table and the data.
- Parameters: basic layer, help layer, loss, optimizer, learning rate, window size, horizon, epochs, batch size, units, seed (on by default), strategy recursive / direct. Later: layer count, dropout rate, scaling, early stopping.
- Losses: MSE, MAE, Huber. Classification losses disabled with an explanation.
- Evaluation: last 20% of the Series is the test part (chronological), rolling error by horizon, MAE and RMSE against the Baseline. Chart shows the test forecast and a dashed future forecast.
- Runs: last 3-5 in `localStorage`; selecting one shows it and can restore its parameters; changing the Series clears them. Forecasts are never appended to the data; recursion happens only inside one Run.
- Demo Series: trend, seasonality, trend + seasonality, noise, spikes (about 200 points, one sentence each); replaces Random. Own files still work.
- Defaults: trend + seasonality, GRU, Dropout, MSE, Adam, learning rate 0.01, window 12, horizon 6, epochs 50, batch 16, units 32.
- Limits (adjust after measuring): 1000 points, 500 epochs, 128 units, window 3-48, horizon 1-24, batch 1-64, hard timeout 2 min. UI shows "queued".
- Export: data with the selected forecast, plus its parameters and errors.
- Undo / Redo and Sheets stay as they are, for data only.
- E2E tests (Playwright), then back into CI and drop the generator placeholders:
  - start with defaults, Generate, the Forecast and its errors appear
  - change a parameter, run again, compare two Runs and restore parameters
  - load an own file, Forecast it
  - disabled losses cannot be picked
  - changing the Series clears the Run history
- Check first: can TensorFlow.js seed every layer and the shuffling?

## Stage 5 – progress and cancellation

- [ ] API Gateway WebSocket API for progress
- [ ] Cancellation: DynamoDB flag + `AbortController`
- [ ] Loss curve drawn live (Stage 4 shows it after training)

## Stage 6 – portfolio

- [ ] README: diagram, decisions, monthly cost, before/after
- [ ] Portfolio text only for what is deployed

## Later

- Login (Cognito), saved history, sheets in the cloud
- Desktop app (Electron)
- Compare several configurations in one go (Step Functions Map)
