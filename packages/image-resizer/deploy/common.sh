# Shared settings for the deploy scripts. Sourced, not run directly.

DEPLOY_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PACKAGE_DIR="$(dirname "$DEPLOY_DIR")"
ROOT_DIR="$(cd "${PACKAGE_DIR}/../.." && pwd)"

log() { printf '\n==> %s\n' "$*"; }

fail() {
  echo "Error: $*" >&2
  exit 1
}

ENVIRONMENT="${ENV:-}"
case "$ENVIRONMENT" in
  dev|staging|prod) ;;
  *) fail "ENV must be dev, staging, or prod." ;;
esac

command -v gcloud >/dev/null 2>&1 || fail "gcloud command is required."

PROJECT_ID="${PROJECT_ID:-www-reporter}"
REGION="${REGION:-asia-east1}"
ARTIFACT_REPO="${ARTIFACT_REPO:-cloud-run-source-deploy}"
SERVICE_NAME="${ENVIRONMENT}-image-resizer"

# Cloud Run runs as RUNTIME_SA. Eventarc calls Cloud Run as TRIGGER_SA.
# Both are defined in gcp-infrastructure: projects/www-reporter/README.md.
# dev and staging share the nonprod accounts.
case "$ENVIRONMENT" in
  prod) SA_ENVIRONMENT=prod ;;
  *) SA_ENVIRONMENT=nonprod ;;
esac
RUNTIME_SA="sa-resizer-${SA_ENVIRONMENT}-runtime@${PROJECT_ID}.iam.gserviceaccount.com"
TRIGGER_SA="sa-resizer-${SA_ENVIRONMENT}-trigger@${PROJECT_ID}.iam.gserviceaccount.com"

SLACK_SECRET="${SERVICE_NAME}_slack-log-hook"

# Cloud Run request timeout. setup-pubsub.sh keeps the ack deadline above it.
TIMEOUT_SECONDS=300

ENV_FILE="${DEPLOY_DIR}/env.${ENVIRONMENT}.public.yaml"

read_env_file() {
  sed -n "s/^$1:[[:space:]]*//p" "$ENV_FILE" | tr -d "\"'[:space:]"
}

SOURCE_BUCKET="$(read_env_file SOURCE_BUCKET)"
TARGET_BUCKET="$(read_env_file TARGET_BUCKET)"

for bucket in "$SOURCE_BUCKET" "$TARGET_BUCKET"; do
  case "$bucket" in
    '') fail "Set SOURCE_BUCKET and TARGET_BUCKET in ${ENV_FILE}" ;;
  esac
done
[ "$SOURCE_BUCKET" != "$TARGET_BUCKET" ] ||
  fail "SOURCE_BUCKET and TARGET_BUCKET must be different."

cat <<EOF
Project:       ${PROJECT_ID}
Region:        ${REGION}
Service:       ${SERVICE_NAME}
Raw images:    gs://${SOURCE_BUCKET}
Resized:       gs://${TARGET_BUCKET}
EOF
