#!/usr/bin/env bash
# Step 2: build the image with Cloud Build and deploy it to Cloud Run.
#
# Usage: ENV=dev|staging|prod ./deploy/deploy.sh
#
# Optional:
#   MAX_INSTANCES  Images processed at the same time. Defaults to 3.
#   ENABLE_SLACK   Set to true to post each image to Slack. Defaults to false.
#   IMAGE          Deploy this existing image instead of building one.
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/common.sh"

MAX_INSTANCES="${MAX_INSTANCES:-3}"
ENABLE_SLACK="${ENABLE_SLACK:-false}"

if [ -z "${IMAGE:-}" ]; then
  TAG="$(git -C "$ROOT_DIR" rev-parse --short HEAD)-$(date +%Y%m%d%H%M%S)"
  IMAGE="${REGION}-docker.pkg.dev/${PROJECT_ID}/${ARTIFACT_REPO}/image-resizer:${TAG}"

  # Upload only what the Dockerfile needs, plus the monorepo lockfile
  BUILD_DIR="$(mktemp -d)"
  trap 'rm -rf "$BUILD_DIR"' EXIT
  cp "$ROOT_DIR/yarn.lock" "$BUILD_DIR/"
  (cd "$PACKAGE_DIR" && cp -R \
    Dockerfile .dockerignore package.json tsconfig.json tsconfig.build.json src \
    "$BUILD_DIR/")

  log "Building ${IMAGE}"
  gcloud builds submit "$BUILD_DIR" --project="$PROJECT_ID" --tag="$IMAGE"
fi

if [ "$ENABLE_SLACK" = "true" ]; then
  SECRET_ARG="--set-secrets=SLACK_LOG_HOOK=${SLACK_SECRET}:latest"
else
  SECRET_ARG="--clear-secrets"
fi

log "Deploying ${SERVICE_NAME}"
# Concurrency 1: one large image can use most of an instance's memory
gcloud run deploy "$SERVICE_NAME" \
  --project="$PROJECT_ID" \
  --region="$REGION" \
  --image="$IMAGE" \
  --service-account="$RUNTIME_SA" \
  --env-vars-file="$ENV_FILE" \
  "$SECRET_ARG" \
  --no-allow-unauthenticated \
  --ingress=internal \
  --cpu=2 \
  --memory=2Gi \
  --timeout="$TIMEOUT_SECONDS" \
  --concurrency=1 \
  --min-instances=0 \
  --max-instances="$MAX_INSTANCES"

log "Done. First deploy? Next: ENV=${ENVIRONMENT} ./deploy/setup-pubsub.sh"
