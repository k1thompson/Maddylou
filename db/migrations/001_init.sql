CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE teams (
  id          text PRIMARY KEY,               -- e.g. 'slice-40', 'slice-18'
  name        text NOT NULL,                  -- '3.5 Slice Girls 40+'
  league      text
);

CREATE TABLE players (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name            text NOT NULL,
  email           text UNIQUE,
  phone           text,
  role            text NOT NULL DEFAULT 'player' CHECK (role IN ('player', 'captain', 'coach')),
  ntrp_rating     text,
  dynamic_rating  numeric(3,2),
  usta_id         text,
  preferred_position text,
  venmo           text,
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE team_members (
  team_id   text NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  PRIMARY KEY (team_id, player_id)
);

CREATE TABLE clubs (
  id       text PRIMARY KEY,                  -- matches CLUBS in packages/core
  name     text NOT NULL,
  address  text
);

-- Status (completed / next / upcoming) is derived from starts_at at read time, never stored.
CREATE TABLE sessions (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id           text NOT NULL REFERENCES teams(id),
  club_id           text NOT NULL REFERENCES clubs(id),
  starts_at         timestamptz NOT NULL,
  ends_at           timestamptz NOT NULL CHECK (ends_at > starts_at),
  courts            text[] NOT NULL DEFAULT '{}',
  session_type      text NOT NULL DEFAULT 'Team Practice',
  notes             text,
  cost_total_cents  integer NOT NULL DEFAULT 0 CHECK (cost_total_cents >= 0),
  cancelled         boolean NOT NULL DEFAULT false,
  confirmation_code text,
  source            text NOT NULL DEFAULT 'manual' CHECK (source IN ('manual', 'email', 'sniper')),
  created_at        timestamptz NOT NULL DEFAULT now(),
  UNIQUE (club_id, confirmation_code)
);
CREATE INDEX sessions_team_start ON sessions (team_id, starts_at);

CREATE TABLE rsvps (
  session_id  uuid NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  player_id   uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  response    text NOT NULL CHECK (response IN ('yes', 'no', 'maybe')),
  paid_at     timestamptz,
  updated_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (session_id, player_id)
);

-- Club portal logins live in Secret Manager; this table only names the secret.
CREATE TABLE club_accounts (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  club_id      text NOT NULL REFERENCES clubs(id),
  label        text NOT NULL,                 -- 'Kelly AYTC account'
  secret_name  text NOT NULL                  -- projects/<p>/secrets/<name>
);

CREATE TABLE booking_requests (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id           text NOT NULL REFERENCES teams(id),
  club_id           text NOT NULL REFERENCES clubs(id),
  club_account_id   uuid REFERENCES club_accounts(id),
  play_date         date NOT NULL,
  start_time        time NOT NULL,
  end_time          time NOT NULL,
  courts_wanted     integer NOT NULL DEFAULT 1 CHECK (courts_wanted BETWEEN 1 AND 4),
  status            text NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending', 'attempting', 'booked', 'failed', 'cancelled')),
  attempts          integer NOT NULL DEFAULT 0,
  last_error        text,
  session_id        uuid REFERENCES sessions(id),
  created_at        timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX booking_requests_pending ON booking_requests (club_id, play_date) WHERE status = 'pending';

CREATE TABLE inbound_emails (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  received_at timestamptz NOT NULL DEFAULT now(),
  from_addr   text NOT NULL,
  subject     text NOT NULL,
  body_text   text NOT NULL,
  parsed      jsonb NOT NULL,
  status      text NOT NULL CHECK (status IN ('applied', 'needs_review', 'ignored')),
  session_id  uuid REFERENCES sessions(id)
);
