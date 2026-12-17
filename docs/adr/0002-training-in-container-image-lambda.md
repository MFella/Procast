# Training runs in a container-image Lambda

SQS triggers the worker directly, with limited maximum concurrency. A container image is expected to be needed because `@tensorflow/tfjs-node` likely exceeds the 250 MB unzipped limit of zip packages (to be measured). Fargate was rejected for slower start and extra ECS/VPC setup; revisit it if training needs more than 15 minutes or 10 GB of memory.
