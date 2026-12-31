#!/usr/bin/env bash
# Step 3: send "file created" events from the raw bucket to Cloud Run.
# Safe to run again. Run after the first deploy.sh.
#
#   raw bucket -> Eventarc trigger -> Pub/Sub topic + subscription -> Cloud Run
#                                              |
#                                              v after MAX_DELIVERY_ATTEMPTS
#                                       dead-letter topic + subscription
#
# Eventarc creates the first topic and subscription. This script creates the
# trigger, the dead-letter pair, and the retry settings.
#
# Usage: ENV=dev|staging|prod ./deploy/setup-pubsub.sh
#
# Optional:
#   MAX_DELIVERY_ATTEMPTS  5 to 100. Defaults to 5.
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/common.sh"

MAX_DELIVERY_ATTEMPTS="${MAX_DELIVERY_ATTEMPTS:-5}"
# Longer than the request timeout, so an image still being resized is not
# delivered a second time. The Pub/Sub maximum is 600.
ACK_DEADLINE=$((TIMEOUT_SECONDS + 30))
RETENTION=7d

TRIGGER_NAME="${SERVICE_NAME}-gcs"
DLQ_TOPIC="${SERVICE_NAME}-dlq"
DLQ_SUBSCRIPTION="${DLQ_TOPIC}-sub"

gcloud run services describe "$SERVICE_NAME" \
  --project="$PROJECT_ID" --region="$REGION" --format='value(metadata.name)' ||
  fail "Cannot read Cloud Run service ${SERVICE_NAME}. Run deploy.sh first."

# The trigger must be in the bucket's location, which can differ from REGION
# (for example, "asia" for a multi-region bucket)
TRIGGER_LOCATION="$(gcloud storage buckets describe "gs://${SOURCE_BUCKET}" \
  --project="$PROJECT_ID" --format='value(location)' | tr '[:upper:]' '[:lower:]')"
[ -n "$TRIGGER_LOCATION" ] || fail "Cannot read the location of gs://${SOURCE_BUCKET}."

PROJECT_NUMBER="$(gcloud projects describe "$PROJECT_ID" --format='value(projectNumber)')"
PUBSUB_AGENT="service-${PROJECT_NUMBER}@gcp-sa-pubsub.iam.gserviceaccount.com"
EVENTARC_AGENT="service-${PROJECT_NUMBER}@gcp-sa-eventarc.iam.gserviceaccount.com"

grant_project_role() {
  gcloud projects add-iam-policy-binding "$PROJECT_ID" \
    --member="serviceAccount:$1" --role="$2" --condition=None --quiet >/dev/null
}

log "Google-managed service agents"
# A new project may not have these accounts yet
for api in pubsub eventarc; do
  gcloud beta services identity create \
    --service="${api}.googleapis.com" --project="$PROJECT_ID"
done
GCS_AGENT="$(gcloud storage service-agent --project="$PROJECT_ID")"

log "Event permissions"
# Cloud Storage publishes the events
grant_project_role "$GCS_AGENT" roles/pubsub.publisher
grant_project_role "$EVENTARC_AGENT" roles/eventarc.serviceAgent
grant_project_role "$TRIGGER_SA" roles/eventarc.eventReceiver
gcloud run services add-iam-policy-binding "$SERVICE_NAME" \
  --project="$PROJECT_ID" --region="$REGION" \
  --member="serviceAccount:${TRIGGER_SA}" --role=roles/run.invoker >/dev/null
# Pub/Sub signs its requests to Cloud Run as the trigger account
gcloud iam service-accounts add-iam-policy-binding "$TRIGGER_SA" \
  --project="$PROJECT_ID" \
  --member="serviceAccount:${PUBSUB_AGENT}" \
  --role=roles/iam.serviceAccountTokenCreator >/dev/null

log "Eventarc trigger ${TRIGGER_NAME} (${TRIGGER_LOCATION})"
describe_trigger() {
  gcloud eventarc triggers describe "$TRIGGER_NAME" \
    --project="$PROJECT_ID" --location="$TRIGGER_LOCATION" --format="$1"
}

if describe_trigger 'value(name)' >/dev/null 2>&1; then
  # Recreating a trigger drops its waiting events, so leave that to a person
  describe_trigger json | grep -Fq "\"${SOURCE_BUCKET}\"" ||
    fail "${TRIGGER_NAME} listens to a different bucket. Delete it, then run this again."
  echo "Already exists"
else
  gcloud eventarc triggers create "$TRIGGER_NAME" \
    --project="$PROJECT_ID" \
    --location="$TRIGGER_LOCATION" \
    --service-account="$TRIGGER_SA" \
    --destination-run-service="$SERVICE_NAME" \
    --destination-run-region="$REGION" \
    --destination-run-path=/ \
    --event-filters=type=google.cloud.storage.object.v1.finalized \
    --event-filters="bucket=${SOURCE_BUCKET}" ||
    fail "Trigger not created. New permissions can take a few minutes; run this again."
fi

SUBSCRIPTION="$(describe_trigger 'value(transport.pubsub.subscription)')"
SUBSCRIPTION="${SUBSCRIPTION##*/}"
[ -n "$SUBSCRIPTION" ] || fail "The trigger has no subscription yet. Run this again."

log "Dead-letter topic ${DLQ_TOPIC}"
if ! gcloud pubsub topics describe "$DLQ_TOPIC" \
  --project="$PROJECT_ID" >/dev/null 2>&1; then
  gcloud pubsub topics create "$DLQ_TOPIC" --project="$PROJECT_ID"
fi
# Without a subscription, the topic would discard its messages
if ! gcloud pubsub subscriptions describe "$DLQ_SUBSCRIPTION" \
  --project="$PROJECT_ID" >/dev/null 2>&1; then
  gcloud pubsub subscriptions create "$DLQ_SUBSCRIPTION" \
    --project="$PROJECT_ID" \
    --topic="$DLQ_TOPIC" \
    --message-retention-duration="$RETENTION" \
    --expiration-period=never
fi

# Pub/Sub moves failed messages itself: it needs to publish to the dead-letter
# topic and acknowledge on the original subscription
gcloud pubsub topics add-iam-policy-binding "$DLQ_TOPIC" \
  --project="$PROJECT_ID" \
  --member="serviceAccount:${PUBSUB_AGENT}" \
  --role=roles/pubsub.publisher >/dev/null
gcloud pubsub subscriptions add-iam-policy-binding "$SUBSCRIPTION" \
  --project="$PROJECT_ID" \
  --member="serviceAccount:${PUBSUB_AGENT}" \
  --role=roles/pubsub.subscriber >/dev/null

log "Retry settings on ${SUBSCRIPTION}"
gcloud pubsub subscriptions update "$SUBSCRIPTION" \
  --project="$PROJECT_ID" \
  --ack-deadline="$ACK_DEADLINE" \
  --message-retention-duration="$RETENTION" \
  --min-retry-delay=100s \
  --max-retry-delay=600s \
  --dead-letter-topic="$DLQ_TOPIC" \
  --max-delivery-attempts="$MAX_DELIVERY_ATTEMPTS"

log "Done. A new trigger can take a few minutes to deliver its first event."
