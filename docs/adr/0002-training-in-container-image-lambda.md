# Training runs in a container-image Lambda

SQS triggers the worker directly, with limited maximum concurrency. A container image is needed: `@tensorflow/tfjs-node` 4.22 installs 685 MB of `node_modules` (384 MB of it native libraries), far over the 250 MB unzipped limit of zip packages (measured in `public.ecr.aws/lambda/nodejs:24`, image 1.65 GB). The function is x86_64; arm64 was not tested. Fargate was rejected for slower start and extra ECS/VPC setup; revisit it if training needs more than 15 minutes or 10 GB of memory.
