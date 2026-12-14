# LetPlay

Team practice scheduling for the 3.5 Slice Girls (40+ / 18+): schedule and RSVPs, per-player court cost,
a court-drop booking worker, and a parser for club booking-confirmation emails.

```
apps/web         React (Vite) UI: Schedule, Roster, Court Sniper, Bookings inbox
apps/api         Hono API on Node, serves the built web app in production
packages/core    Shared logic: session status, cost split, club booking windows, email parser (+ tests)
workers/sniper   Playwright worker, run as a Cloud Run Job per club
db/migrations    PostgreSQL schema
infra/gcp        deploy.sh: Cloud Run, Cloud SQL, Secret Manager, Cloud Scheduler
legacy/          The earlier MatchPoint prototype, kept for reference
```

## Run locally

```bash
npm install
cp .env.example .env                      # point DATABASE_URL at a local Postgres 16
export $(grep -v '^#' .env | xargs)
npm run db:migrate && npm run db:seed     # seeds db/seed.local.json if present, else the example
npm run dev:api                           # :8080
npm run dev:web                           # :5173, proxies /api to :8080
npm test                                  # core unit tests
npm run typecheck
```

**Real roster:** copy `db/seed.example.json` to `db/seed.local.json` and fill in the team. That file is
gitignored so players' emails and phone numbers never land in the repo.

## How it works

- **Session status is computed, not stored.** "Done / Next up / Upcoming" comes from `starts_at` vs. now,
  so the schedule can't go stale.
- **Booking emails** are POSTed to `/api/inbound-email` as `{ from, subject, text }` with the header
  `X-LetPlay-Inbound-Secret`. The parser pulls club, date, times, courts, amount and confirmation number.
  It updates a matching session, creates one if a booking request names the team, marks cancellations,
  and puts anything it can't place in the Bookings inbox as `needs_review`. It never guesses.
- **Court Sniper**: captains queue requests in the UI. Cloud Scheduler starts the club's job 2 minutes
  before release. The job claims due requests (`FOR UPDATE SKIP LOCKED`), signs in early, waits for the
  exact release second, and retries every 2 s for 30 s at most.
  - Dry run is the default (`SNIPER_DRY_RUN=true`): it fills the form and stops before confirming.
  - It stays in dry run for any club whose window isn't marked `verified` in `packages/core/src/clubs.ts`.

## Deploy to GCP

```bash
export PROJECT_ID=your-project           # ID or number
./infra/gcp/deploy.sh setup                 # APIs, Artifact Registry, Cloud SQL, secrets, service accounts
./infra/gcp/deploy.sh app                   # build + deploy web/API to Cloud Run
./infra/gcp/deploy.sh migrate               # run DB migrations as a Cloud Run Job
./infra/gcp/deploy.sh seed                  # load clubs/teams/roster (db/seed.local.json) via Cloud SQL proxy
./infra/gcp/deploy.sh club-secret aytc      # store a club login in Secret Manager (prompted)
./infra/gcp/deploy.sh sniper                # deploy sniper jobs (dry run unless SNIPER_DRY_RUN=false)
./infra/gcp/deploy.sh schedule              # Cloud Scheduler triggers, Pacific time
```

Cloud SQL has no authorized networks: only the IAM-checked Cloud SQL connector reaches it. Each workload
has its own service account and can read only its own secrets.

## Not done yet

1. **Sign-in.** The API has no auth, so the Cloud Run service is deployed private
   (`--no-allow-unauthenticated`). Add login, for example Identity Platform or email magic links, before
   opening it to the team.
2. **Inbound-mail route.** Pick a provider for the bookings@ address (Postmark, SendGrid or Mailgun
   inbound) and point its webhook at `/api/inbound-email`. That route will have to be reachable publicly,
   or go through a small public relay, once sign-in exists.
3. **Club portal adapters.** Record each one with `npx playwright codegen <booking url>`; see
   `workers/sniper/src/adapters/index.ts`.
4. **Booking windows.** Confirm each club's real release time and days-ahead, then set `verified: true`.
   Check each club's terms on automated booking too.
