#!/usr/bin/env bash
# LetPlay on GCP: Cloud Run (web + API), Cloud SQL Postgres, Secret Manager, Cloud Run Jobs + Cloud Scheduler.
# Usage: PROJECT_ID=my-project ./infra/gcp/deploy.sh [setup|app|sniper|schedule|migrate]
# Run `setup` once, then `app` / `sniper` on each release. Idempotent where gcloud allows it.
set -euo pipefail

PROJECT_ID="${PROJECT_ID:?set PROJECT_ID (project ID or number)}"
# Accept a project number too: service-account emails and image paths need the ID.
if [[ "$PROJECT_ID" =~ ^[0-9]+$ ]]; then
  PROJECT_ID="$(gcloud projects describe "$PROJECT_ID" --format='value(projectId)')"
  echo "Using project ID: $PROJECT_ID"
fi
REGION="${REGION:-us-west1}"                       # The Dalles, OR: close to Seattle
SQL_INSTANCE="${SQL_INSTANCE:-letplay-db}"
REPO="${REPO:-letplay}"
REGISTRY="$REGION-docker.pkg.dev/$PROJECT_ID/$REPO"
TAG="${TAG:-$(git rev-parse --short HEAD)}"
SQL_CONN="$PROJECT_ID:$REGION:$SQL_INSTANCE"
APP_SA="letplay-app@$PROJECT_ID.iam.gserviceaccount.com"
SNIPER_SA="letplay-sniper@$PROJECT_ID.iam.gserviceaccount.com"
SCHED_SA="letplay-scheduler@$PROJECT_ID.iam.gserviceaccount.com"
g() { gcloud --project "$PROJECT_ID" "$@"; }

setup() {
  g services enable run.googleapis.com sqladmin.googleapis.com secretmanager.googleapis.com \
    artifactregistry.googleapis.com cloudscheduler.googleapis.com cloudbuild.googleapis.com
  g artifacts repositories describe "$REPO" --location "$REGION" >/dev/null 2>&1 ||
    g artifacts repositories create "$REPO" --repository-format docker --location "$REGION"

  # Postgres 16. No authorized networks: reachable only through the IAM-checked Cloud SQL connector.
  g sql instances describe "$SQL_INSTANCE" >/dev/null 2>&1 ||
    g sql instances create "$SQL_INSTANCE" --database-version POSTGRES_16 --region "$REGION" \
      --edition ENTERPRISE --tier db-f1-micro --storage-auto-increase \
      --backup-start-time 10:00 --enable-point-in-time-recovery --deletion-protection
  g sql databases describe letplay --instance "$SQL_INSTANCE" >/dev/null 2>&1 ||
    g sql databases create letplay --instance "$SQL_INSTANCE"
  if ! g secrets describe database-url >/dev/null 2>&1; then
    DB_PASS="$(openssl rand -base64 30 | tr -d '/+=')"
    g sql users create letplay --instance "$SQL_INSTANCE" --password "$DB_PASS"
    printf 'postgres://letplay:%s@localhost/letplay?host=/cloudsql/%s' "$DB_PASS" "$SQL_CONN" |
      g secrets create database-url --data-file=-
  fi
  g secrets describe inbound-email-secret >/dev/null 2>&1 ||
    openssl rand -hex 32 | tr -d '\n' | g secrets create inbound-email-secret --data-file=-

  # One least-privilege service account per workload.
  for sa in letplay-app letplay-sniper letplay-scheduler; do
    g iam service-accounts describe "$sa@$PROJECT_ID.iam.gserviceaccount.com" >/dev/null 2>&1 ||
      g iam service-accounts create "$sa"
  done
  for sa in "$APP_SA" "$SNIPER_SA"; do
    g projects add-iam-policy-binding "$PROJECT_ID" --member "serviceAccount:$sa" --role roles/cloudsql.client --condition None >/dev/null
    g secrets add-iam-policy-binding database-url --member "serviceAccount:$sa" --role roles/secretmanager.secretAccessor >/dev/null
  done
  g secrets add-iam-policy-binding inbound-email-secret --member "serviceAccount:$APP_SA" --role roles/secretmanager.secretAccessor >/dev/null
  echo "Setup done. Add club logins with: ./infra/gcp/deploy.sh club-secret <club_id>"
}

# Store one club portal login (prompted, never echoed) and let only the sniper read it.
club_secret() {
  local club="${1:?club id}"
  read -rp "$club username: " user; read -rsp "$club password: " pass; echo
  for kind in username password; do
    local name="club-$club-$kind" val; [[ $kind == username ]] && val="$user" || val="$pass"
    if g secrets describe "$name" >/dev/null 2>&1; then printf '%s' "$val" | g secrets versions add "$name" --data-file=-
    else printf '%s' "$val" | g secrets create "$name" --data-file=-; fi
    g secrets add-iam-policy-binding "$name" --member "serviceAccount:$SNIPER_SA" --role roles/secretmanager.secretAccessor >/dev/null
  done
}

build() { # $1 = dockerfile, $2 = image name
  local cfg; cfg="$(mktemp)"
  cat > "$cfg" <<YAML
steps:
- name: gcr.io/cloud-builders/docker
  args: [build, -f, $1, -t, $REGISTRY/$2:$TAG, .]
images: [$REGISTRY/$2:$TAG]
YAML
  g builds submit --region "$REGION" --config "$cfg" .
  rm -f "$cfg"
}

app() {
  build apps/api/Dockerfile letplay-app
  # Private until sign-in is built: only principals with roles/run.invoker can open it.
  # Use `gcloud run services proxy letplay-app --region $REGION` to browse it locally.
  g run deploy letplay-app --image "$REGISTRY/letplay-app:$TAG" --region "$REGION" \
    --service-account "$APP_SA" --add-cloudsql-instances "$SQL_CONN" \
    --set-secrets DATABASE_URL=database-url:latest,INBOUND_EMAIL_SECRET=inbound-email-secret:latest \
    --no-allow-unauthenticated --min-instances 0 --max-instances 3 --memory 512Mi
}

migrate() {
  g run jobs deploy letplay-migrate --image "$REGISTRY/letplay-app:$TAG" --region "$REGION" \
    --service-account "$APP_SA" --set-cloudsql-instances "$SQL_CONN" \
    --set-secrets DATABASE_URL=database-url:latest --command npx --args tsx,scripts/migrate.ts --execute-now --wait
}

# Load clubs, teams, players and sessions into Cloud SQL from this machine (Cloud Shell works).
# Uses db/seed.local.json if present, else the example file.
seed() {
  local url port=5439 pid
  url="$(g secrets versions access latest --secret database-url)"
  url="${url%%\?*}"; url="${url/@localhost/@127.0.0.1:$port}"
  cloud-sql-proxy --gcloud-auth --port "$port" "$SQL_CONN" >/dev/null 2>&1 & pid=$!
  trap 'kill $pid 2>/dev/null' RETURN
  sleep 4
  [[ -d node_modules ]] || npm ci
  DATABASE_URL="$url" npm run db:seed
}

# Clubs the sniper runs for. Add one here once its adapter exists and its window is verified.
SNIPER_CLUBS=(aytc boeing)

sniper() {
  build workers/sniper/Dockerfile letplay-sniper
  for club in "${SNIPER_CLUBS[@]}"; do
    local secrets="DATABASE_URL=database-url:latest"
    g secrets describe "club-$club-username" >/dev/null 2>&1 &&
      secrets+=",CLUB_USERNAME=club-$club-username:latest,CLUB_PASSWORD=club-$club-password:latest"
    g run jobs deploy "sniper-${club//_/-}" --image "$REGISTRY/letplay-sniper:$TAG" --region "$REGION" \
      --service-account "$SNIPER_SA" --set-cloudsql-instances "$SQL_CONN" --set-secrets "$secrets" \
      --set-env-vars "CLUB_ID=$club,SNIPER_DRY_RUN=${SNIPER_DRY_RUN:-true}" \
      --memory 2Gi --cpu 1 --task-timeout 15m --max-retries 0
  done
}

# Fire 2 minutes before each release (Pacific). The job waits for the exact second itself.
schedule() {
  declare -A CRON=( [aytc]="8 9 * * *" [boeing]="58 11 * * *" )
  for club in "${SNIPER_CLUBS[@]}"; do
    local job="sniper-${club//_/-}"
    g run jobs add-iam-policy-binding "$job" --region "$REGION" --member "serviceAccount:$SCHED_SA" --role roles/run.invoker >/dev/null
    local uri="https://run.googleapis.com/v2/projects/$PROJECT_ID/locations/$REGION/jobs/$job:run"
    local verb=create; g scheduler jobs describe "$job" --location "$REGION" >/dev/null 2>&1 && verb=update
    g scheduler jobs "$verb" http "$job" --location "$REGION" --schedule "${CRON[$club]}" \
      --time-zone America/Los_Angeles --uri "$uri" --http-method POST --oauth-service-account-email "$SCHED_SA"
  done
}

case "${1:-}" in
  setup) setup ;; club-secret) club_secret "${2:-}" ;; app) app ;; migrate) migrate ;; seed) seed ;;
  sniper) sniper ;; schedule) schedule ;;
  *) echo "usage: $0 setup|club-secret <club>|app|migrate|seed|sniper|schedule"; exit 1 ;;
esac
