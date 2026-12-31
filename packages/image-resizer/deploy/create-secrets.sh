#!/usr/bin/env bash
# Optional: store the Slack webhook URL used when deploying with
# ENABLE_SLACK=true. Run after setup-infra.sh. Run again to replace the value.
#
# Usage: ENV=dev|staging|prod ./deploy/create-secrets.sh
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/common.sh"

read -rsp "Value for ${SLACK_SECRET}: " value
printf '\n'
[ -n "$value" ] || fail "The value cannot be empty."

if ! gcloud secrets describe "$SLACK_SECRET" \
  --project="$PROJECT_ID" >/dev/null 2>&1; then
  gcloud secrets create "$SLACK_SECRET" \
    --project="$PROJECT_ID" \
    --labels="env=${ENVIRONMENT},service=${SERVICE_NAME},managed-by=deploy-script,data-class=credential" \
    --replication-policy=automatic
fi
printf '%s' "$value" | gcloud secrets versions add "$SLACK_SECRET" \
  --project="$PROJECT_ID" --data-file=-
unset value

gcloud secrets add-iam-policy-binding "$SLACK_SECRET" \
  --project="$PROJECT_ID" \
  --member="serviceAccount:${RUNTIME_SA}" \
  --role=roles/secretmanager.secretAccessor >/dev/null

log "Done. Deploy with ENABLE_SLACK=true to use it."
