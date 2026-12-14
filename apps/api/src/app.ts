import { Hono } from 'hono';
import { timingSafeEqual } from 'node:crypto';
import { costPerPlayer, deriveStatuses, CLUBS } from '@letplay/core';
import { pool } from './db.js';
import { handleInboundEmail } from './inbound.js';

export const app = new Hono();

app.get('/healthz', (c) => c.text('ok'));

app.get('/api/teams', async (c) => {
  const { rows } = await pool.query('SELECT id, name, league FROM teams ORDER BY id');
  return c.json(rows);
});

app.get('/api/clubs', (c) => c.json(Object.values(CLUBS)));

app.get('/api/teams/:teamId/players', async (c) => {
  const { rows } = await pool.query(
    `SELECT p.id, p.name, p.role, p.ntrp_rating, p.dynamic_rating, p.preferred_position, p.venmo
     FROM players p JOIN team_members tm ON tm.player_id = p.id
     WHERE tm.team_id = $1 ORDER BY (p.role = 'player'), p.name`,
    [c.req.param('teamId')]
  );
  return c.json(rows);
});

app.get('/api/teams/:teamId/sessions', async (c) => {
  const { rows } = await pool.query(
    `SELECT s.id, s.club_id, cl.name AS club_name, cl.address, s.starts_at, s.ends_at, s.courts,
            s.session_type, s.notes, s.cost_total_cents, s.cancelled, s.confirmation_code,
            COALESCE(json_object_agg(r.player_id, r.response) FILTER (WHERE r.player_id IS NOT NULL), '{}') AS rsvps
     FROM sessions s JOIN clubs cl ON cl.id = s.club_id
     LEFT JOIN rsvps r ON r.session_id = s.id
     WHERE s.team_id = $1
     GROUP BY s.id, cl.name, cl.address
     ORDER BY s.starts_at`,
    [c.req.param('teamId')]
  );
  const withStatus = deriveStatuses(
    rows.map((r) => ({ ...r, startsAt: new Date(r.starts_at), endsAt: new Date(r.ends_at) })),
    new Date()
  );
  return c.json(
    withStatus.map(({ startsAt, endsAt, ...s }) => {
      const yes = Object.values(s.rsvps as Record<string, string>).filter((v) => v === 'yes').length;
      return { ...s, attending: yes, cost_per_player_cents: costPerPlayer(s.cost_total_cents, yes) };
    })
  );
});

app.put('/api/sessions/:sessionId/rsvps/:playerId', async (c) => {
  const { response } = await c.req.json<{ response: string }>();
  if (!['yes', 'no', 'maybe'].includes(response)) return c.json({ error: 'response must be yes, no or maybe' }, 400);
  await pool.query(
    `INSERT INTO rsvps (session_id, player_id, response) VALUES ($1,$2,$3)
     ON CONFLICT (session_id, player_id) DO UPDATE SET response = EXCLUDED.response, updated_at = now()`,
    [c.req.param('sessionId'), c.req.param('playerId'), response]
  );
  return c.json({ ok: true });
});

app.get('/api/booking-requests', async (c) => {
  const { rows } = await pool.query(
    `SELECT id, team_id, club_id, to_char(play_date, 'YYYY-MM-DD') AS play_date,
            to_char(start_time, 'HH24:MI') AS start_time, to_char(end_time, 'HH24:MI') AS end_time,
            courts_wanted, status, attempts, last_error
     FROM booking_requests ORDER BY play_date, start_time`
  );
  return c.json(rows);
});

app.post('/api/booking-requests', async (c) => {
  const b = await c.req.json<{ team_id: string; club_id: string; play_date: string; start_time: string; end_time: string; courts_wanted?: number }>();
  if (!CLUBS[b.club_id]) return c.json({ error: 'unknown club' }, 400);
  const { rows } = await pool.query(
    `INSERT INTO booking_requests (team_id, club_id, play_date, start_time, end_time, courts_wanted)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
    [b.team_id, b.club_id, b.play_date, b.start_time, b.end_time, b.courts_wanted ?? 1]
  );
  return c.json(rows[0], 201);
});

app.get('/api/inbound-emails', async (c) => {
  const { rows } = await pool.query('SELECT id, received_at, from_addr, subject, parsed, status, session_id FROM inbound_emails ORDER BY received_at DESC LIMIT 50');
  return c.json(rows);
});

/** Webhook for the inbound-mail provider (bookings@ address). Expects JSON { from, subject, text }. */
app.post('/api/inbound-email', async (c) => {
  const expected = process.env.INBOUND_EMAIL_SECRET ?? '';
  const got = c.req.header('x-letplay-inbound-secret') ?? '';
  if (!expected || got.length !== expected.length || !timingSafeEqual(Buffer.from(got), Buffer.from(expected))) {
    return c.json({ error: 'unauthorized' }, 401);
  }
  const body = await c.req.json<{ from?: string; subject?: string; text?: string }>();
  if (!body.from || !body.subject || typeof body.text !== 'string') return c.json({ error: 'from, subject and text are required' }, 400);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await handleInboundEmail(client, { from: body.from, subject: body.subject, text: body.text });
    await client.query('COMMIT');
    return c.json(result);
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
});
