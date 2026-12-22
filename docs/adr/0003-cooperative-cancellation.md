# Cooperative cancellation of Forecast Jobs

A running Lambda invocation cannot be stopped from outside. The API sets a "cancelled" flag in DynamoDB; the worker reads it after an epoch, aborts its `AbortController` and sets `model.stopTraining`. Fargate with `StopTask` would allow a hard stop, but was not worth the extra infrastructure.
