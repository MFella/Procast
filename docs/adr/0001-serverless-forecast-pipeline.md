# Serverless forecast pipeline

Redis/BullMQ, gRPC (with grpcwebproxy) and MongoDB are replaced by: NestJS API in one Lambda, SQS with a dead-letter queue, a separate worker Lambda, DynamoDB (jobs and results expire after 7 days) and an API Gateway WebSocket API for progress. A public demo must cost close to nothing when idle (budget 5 USD / month), which rules out always-on containers and ElastiCache.
