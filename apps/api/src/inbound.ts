import type { PoolClient } from 'pg';
import { parseBookingEmail, type InboundEmail, PACIFIC, zonedTimeToUtc } from '@letplay/core';

const toUtc = (date: string, time: string) => {
  const [y, m, d] = date.split('-').map(Number);
  const [h, mi] = time.split(':').map(Number);
  return zonedTimeToUtc(y!, m!, d!, h!, mi!, PACIFIC);
};

/**
 * Store an inbound confirmation email and apply it to the schedule when it's unambiguous.
 * Anything we can't place with certainty is kept with status 'needs_review'.
 */
export async function handleInboundEmail(db: PoolClient, email: InboundEmail) {
  const parsed = parseBookingEmail(email);
  let status: 'applied' | 'needs_review' = 'needs_review';
  let sessionId: string | null = null;
  let reason = parsed.missing.length ? `missing ${parsed.missing.join(', ')}` : '';

  if (!parsed.missing.length) {
    const startsAt = toUtc(parsed.date!, parsed.startTime!);
    const endsAt = toUtc(parsed.date!, parsed.endTime!);
    const existing = await db.query(
      `SELECT id FROM sessions WHERE club_id = $1 AND (starts_at = $2 OR (confirmation_code IS NOT NULL AND confirmation_code = $3))`,
      [parsed.clubId, startsAt, parsed.confirmationCode]
    );

    if (parsed.isCancellation) {
      if (existing.rows.length === 1) {
        sessionId = existing.rows[0].id;
        await db.query('UPDATE sessions SET cancelled = true WHERE id = $1', [sessionId]);
        status = 'applied';
      } else reason = 'cancellation matches no single session';
    } else if (existing.rows.length === 1) {
      sessionId = existing.rows[0].id;
      await db.query(
        `UPDATE sessions SET ends_at = $2,
           courts = CASE WHEN cardinality($3::text[]) > 0 THEN $3 ELSE courts END,
           cost_total_cents = COALESCE($4, cost_total_cents),
           confirmation_code = COALESCE($5, confirmation_code), cancelled = false
         WHERE id = $1`,
        [sessionId, endsAt, parsed.courts, parsed.amountCents, parsed.confirmationCode]
      );
      status = 'applied';
    } else {
      // New booking: only place it if a pending/attempting booking request tells us which team it's for.
      const req = await db.query(
        `SELECT id, team_id FROM booking_requests
         WHERE club_id = $1 AND play_date = $2 AND start_time = $3 AND status IN ('pending', 'attempting', 'booked')
         ORDER BY created_at LIMIT 1`,
        [parsed.clubId, parsed.date, parsed.startTime]
      );
      if (req.rows.length) {
        const ins = await db.query(
          `INSERT INTO sessions (team_id, club_id, starts_at, ends_at, courts, cost_total_cents, confirmation_code, source)
           VALUES ($1,$2,$3,$4,$5,$6,$7,'email') RETURNING id`,
          [req.rows[0].team_id, parsed.clubId, startsAt, endsAt, parsed.courts, parsed.amountCents ?? 0, parsed.confirmationCode]
        );
        sessionId = ins.rows[0].id;
        await db.query(`UPDATE booking_requests SET status = 'booked', session_id = $2 WHERE id = $1`, [req.rows[0].id, sessionId]);
        status = 'applied';
      } else reason = 'no session or booking request to attach to; pick a team';
    }
  }

  const row = await db.query(
    `INSERT INTO inbound_emails (from_addr, subject, body_text, parsed, status, session_id)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
    [email.from, email.subject, email.text, { ...parsed, reason }, status, sessionId]
  );
  return { id: row.rows[0].id as string, status, sessionId, parsed, reason };
}
