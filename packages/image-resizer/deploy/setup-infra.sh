#!/usr/bin/env bash
# Step 1: enable APIs and check that the buckets, service accounts, and image
# repository from gcp-infrastructure exist. Safe to run again.
#
# Usage: ENV=dev|staging|prod ./deploy/setup-infra.sh
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/common.sh"

log "Enabling APIs"
gcloud services enable \
  artifactregistry.googleapis.com \
  cloudbuild.googleapis.com \
  eventarc.googleapis.com \
  iam.googleapis.com \
  pubsub.googleapis.com \
  run.googleapis.com \
  secretmanager.googleapis.com \
  storage.googleapis.com \
  --project="$PROJECT_ID"

log "Checking resources managed in gcp-infrastructure"
gcloud artifacts repositories describe "$ARTIFACT_REPO" \
  --project="$PROJECT_ID" --location="$REGION" --format='value(name)' ||
  fail "Cannot read image repository ${ARTIFACT_REPO}. Set up gcp-infrastructure/projects/www-reporter first."
for bucket in "$SOURCE_BUCKET" "$TARGET_BUCKET"; do
  gcloud storage buckets describe "gs://${bucket}" \
    --project="$PROJECT_ID" --format='value(name)' ||
    fail "Cannot read gs://${bucket}. Set up gcp-infrastructure/projects/www-reporter first."
done
for email in "$RUNTIME_SA" "$TRIGGER_SA"; do
  gcloud iam service-accounts describe "$email" \
    --project="$PROJECT_ID" --format='value(email)' ||
    fail "Cannot read ${email}. Set up gcp-infrastructure/projects/www-reporter first."
done

log "Done. Next: ENV=${ENVIRONMENT} ./deploy/deploy.sh"
