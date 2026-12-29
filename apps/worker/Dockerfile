FROM public.ecr.aws/lambda/nodejs:24
WORKDIR ${LAMBDA_TASK_ROOT}
COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund
# Fails the build if the native binding did not install
RUN node -e "require('@tensorflow/tfjs-node')"
COPY index.mjs ./
COPY src ./src
CMD ["index.handler"]
