import { describe, expect, it } from 'vitest';
import { deriveStatuses, costPerPlayer } from './sessions.js';
import { CLUBS, releaseInstant } from './clubs.js';
import { zonedTimeToUtc, PACIFIC } from './time.js';
import { parseBookingEmail } from './emailParser.js';

const pt = (iso: string) => {
  const [d, t] = iso.split('T');
  const [y, m, dd] = d!.split('-').map(Number);
  const [h, mi] = t!.split(':').map(Number);
  return zonedTimeToUtc(y!, m!, dd!, h!, mi!, PACIFIC);
};

describe('deriveStatuses', () => {
  const s = (id: string, start: string, end: string) => ({ id, startsAt: pt(start), endsAt: pt(end) });
  const sessions = [
    s('dec9', '2026-12-09T17:30', '2026-12-09T19:30'),
    s('dec13', '2026-12-13T07:30', '2026-12-13T09:30'),
    s('dec16', '2026-12-16T17:30', '2026-12-16T19:30'),
    s('dec20', '2026-12-20T07:30', '2026-12-20T09:30'),
  ];
  it('marks past sessions completed and the first future one next', () => {
    const r = deriveStatuses(sessions, pt('2026-12-13T14:00'));
    expect(r.map((x) => x.status)).toEqual(['completed', 'completed', 'next', 'upcoming']);
  });
  it('treats a session underway as in progress, with no separate "next"', () => {
    const r = deriveStatuses(sessions, pt('2026-12-13T08:00'));
    expect(r.map((x) => x.status)).toEqual(['completed', 'in_progress', 'upcoming', 'upcoming']);
  });
});

describe('costPerPlayer', () => {
  it('rounds up to the cent', () => {
    expect(costPerPlayer(11200, 8)).toBe(1400);
    expect(costPerPlayer(5600, 3)).toBe(1867);
    expect(costPerPlayer(5600, 0)).toBeNull();
  });
});

describe('releaseInstant', () => {
  it('AYTC releases 7 days ahead at 9:10 AM Pacific (PST)', () => {
    expect(releaseInstant(CLUBS.aytc!, '2026-12-20').toISOString()).toBe('2026-12-13T17:10:00.000Z');
  });
  it('handles daylight time', () => {
    expect(releaseInstant(CLUBS.aytc!, '2026-07-08').toISOString()).toBe('2026-07-01T16:10:00.000Z');
  });
  it('crosses month boundaries', () => {
    expect(releaseInstant(CLUBS.boeing!, '2027-01-03').toISOString()).toBe('2026-12-27T20:00:00.000Z');
  });
});

describe('parseBookingEmail', () => {
  it('parses a typical confirmation', () => {
    const r = parseBookingEmail({
      from: 'noreply@eastsidetennis.com',
      subject: 'Reservation Confirmation - Eastside Tennis Center',
      text: 'Date: Sunday, December 20, 2026\nTime: 7:30 AM - 9:30 AM\nCourts 1 & 2\nTotal charged: $112.00\nConfirmation #: ETC-88213',
    });
    expect(r).toMatchObject({
      clubId: 'eastside', date: '2026-12-20', startTime: '07:30', endTime: '09:30',
      courts: ['1', '2'], amountCents: 11200, confirmationCode: 'ETC-88213', isCancellation: false, missing: [],
    });
  });
  it('handles numeric dates, shared am/pm and cancellations', () => {
    const r = parseBookingEmail({
      from: 'bookings@aytc.example',
      subject: 'Cancelled: Amy Yee court booking',
      text: 'Your booking on 12/23/2026 from 5:30-7:30pm on Court 4 was cancelled.',
    });
    expect(r).toMatchObject({ clubId: 'aytc', date: '2026-12-23', startTime: '17:30', endTime: '19:30', courts: ['4'], isCancellation: true });
  });
  it('reports what it could not find instead of guessing', () => {
    const r = parseBookingEmail({ from: 'x@y.com', subject: 'Hello', text: 'See you soon' });
    expect(r.missing).toEqual(['clubId', 'date', 'startTime', 'endTime']);
  });
});
