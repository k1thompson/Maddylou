/**
 * Court Drop Sniper: a Cloud Run Job, started by Cloud Scheduler a couple of minutes before a club's
 * release time. It claims due booking requests for one club, signs in early, waits for the exact
 * release instant, then tries to book. Defaults to dry run; never books live for an unverified club.
 */
import pg from 'pg';
import { chromium } from 'playwright';
import { CLUBS, releaseInstant } from '@letplay/core';
import { ADAPTERS } from './adapters/index.js';

const clubId = process.env.CLUB_ID ?? '';
const club = CLUBS[clubId];
const adapter = ADAPTERS[clubId];
if (!club || !adapter) throw new Error(`Unknown CLUB_ID "${clubId}"`);

const dryRun = process.env.SNIPER_DRY_RUN !== 'false' || !club.verified;
if (process.env.SNIPER_DRY_RUN === 'false' && !club.verified) {
  console.warn(`${club.name} booking window is not verified in packages/core/src/clubs.ts; staying in dry run.`);
}
const LOOKAHEAD_MS = 15 * 60_000;     // claim requests whose window opens in the next 15 minutes
const RETRY_FOR_MS = 30_000;          // keep trying this long after release, then give up
const RETRY_EVERY_MS = 2_000;         // be gentle with the club's site

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();

const now = Date.now();
// Claim candidates atomically so overlapping runs never double-book.
const { rows: pending } = await db.query(
  `UPDATE booking_requests SET status = 'attempting', attempts = attempts + 1
   WHERE id IN (
     SELECT id FROM booking_requests WHERE club_id = $1 AND status = 'pending' AND play_date >= CURRENT_DATE
     FOR UPDATE SKIP LOCKED)
   RETURNING id, to_char(play_date, 'YYYY-MM-DD') AS play_date, to_char(start_time, 'HH24:MI') AS start_time,
             to_char(end_time, 'HH24:MI') AS end_time, courts_wanted`,
  [clubId]
);
const due = pending.filter((r) => {
  const t = releaseInstant(club, r.play_date).getTime();
  return t - now <= LOOKAHEAD_MS && now - t <= 24 * 3600_000;
});
const notDue = pending.filter((r) => !due.includes(r));
if (notDue.length) {
  await db.query(`UPDATE booking_requests SET status = 'pending', attempts = attempts - 1 WHERE id = ANY($1)`, [notDue.map((r) => r.id)]);
}
console.log(`${club.name}: ${due.length} request(s) due${dryRun ? ' (dry run)' : ''}`);

if (due.length) {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await adapter.login(page, { username: process.env.CLUB_USERNAME ?? '', password: process.env.CLUB_PASSWORD ?? '' });
    for (const r of due) {
      const release = releaseInstant(club, r.play_date).getTime();
      const wait = release - Date.now();
      if (wait > 0) { console.log(`waiting ${Math.round(wait / 1000)}s for release`); await sleep(wait); }

      let result = { booked: false, reason: 'not attempted' } as Awaited<ReturnType<typeof adapter.book>>;
      const deadline = Date.now() + RETRY_FOR_MS;
      do {
        try {
          result = await adapter.book(page, { playDate: r.play_date, startTime: r.start_time, endTime: r.end_time, courtsWanted: r.courts_wanted }, { dryRun });
        } catch (e) {
          result = { booked: false, reason: e instanceof Error ? e.message : String(e) };
        }
        if (result.booked || dryRun) break;
        await sleep(RETRY_EVERY_MS);
      } while (Date.now() < deadline);

      // A booked request becomes a session when the club's confirmation email arrives (see /api/inbound-email).
      await db.query(
        `UPDATE booking_requests SET status = $2, last_error = $3 WHERE id = $1`,
        [r.id, result.booked ? 'booked' : dryRun ? 'pending' : 'failed', result.booked ? null : result.reason ?? null]
      );
      console.log(`${r.play_date} ${r.start_time}: ${result.booked ? `booked ${result.confirmationCode ?? ''}` : result.reason}`);
    }
  } catch (e) {
    await db.query(`UPDATE booking_requests SET status = 'pending', last_error = $2 WHERE id = ANY($1) AND status = 'attempting'`,
      [due.map((r) => r.id), e instanceof Error ? e.message : String(e)]);
    throw e;
  } finally {
    await browser.close();
  }
}
await db.end();

function sleep(ms: number) { return new Promise((r) => setTimeout(r, ms)); }
