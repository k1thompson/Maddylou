// Loads db/seed.local.json (your real roster, gitignored) or falls back to db/seed.example.json.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import pg from 'pg';
import { CLUBS, PACIFIC, zonedTimeToUtc } from '@letplay/core';

const root = join(import.meta.dirname, '..', 'db');
const file = existsSync(join(root, 'seed.local.json')) ? 'seed.local.json' : 'seed.example.json';
const seed = JSON.parse(readFileSync(join(root, file), 'utf8'));
console.log(`seeding from db/${file}`);

const pt = (s: string) => {
  const [d, t] = s.split('T');
  const [y, m, dd] = d!.split('-').map(Number);
  const [h, mi] = t!.split(':').map(Number);
  return zonedTimeToUtc(y!, m!, dd!, h!, mi!, PACIFIC);
};

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
await db.query('BEGIN');
for (const c of Object.values(CLUBS)) {
  await db.query('INSERT INTO clubs (id, name, address) VALUES ($1,$2,$3) ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, address = EXCLUDED.address', [c.id, c.name, c.address]);
}
for (const t of seed.teams) {
  await db.query('INSERT INTO teams (id, name, league) VALUES ($1,$2,$3) ON CONFLICT (id) DO NOTHING', [t.id, t.name, t.league]);
}
for (const p of seed.players) {
  const { rows } = await db.query(
    `INSERT INTO players (name, email, phone, role, ntrp_rating, dynamic_rating, usta_id, preferred_position, venmo)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name RETURNING id`,
    [p.name, p.email, p.phone ?? null, p.role ?? 'player', p.ntrp_rating ?? null, p.dynamic_rating ?? null, p.usta_id ?? null, p.pref ?? null, p.venmo ?? null]
  );
  for (const team of p.teams ?? []) {
    await db.query('INSERT INTO team_members VALUES ($1,$2) ON CONFLICT DO NOTHING', [team, rows[0].id]);
  }
}
for (const s of seed.sessions) {
  await db.query(
    `INSERT INTO sessions (team_id, club_id, starts_at, ends_at, courts, session_type, cost_total_cents, notes)
     SELECT $1,$2,$3,$4,$5,$6,$7,$8
     WHERE NOT EXISTS (SELECT 1 FROM sessions WHERE team_id = $1 AND club_id = $2 AND starts_at = $3)`,
    [s.team, s.club, pt(s.start), pt(s.end), s.courts ?? [], s.type ?? 'Team Practice', Math.round((s.cost ?? 0) * 100), s.notes ?? null]
  );
}
await db.query('COMMIT');
await db.end();
console.log('done');
