import { findClubByText } from './clubs.js';

export interface InboundEmail {
  from: string;
  subject: string;
  text: string;
}

export interface ParsedBooking {
  clubId: string | null;
  /** YYYY-MM-DD */
  date: string | null;
  /** HH:MM, 24h */
  startTime: string | null;
  endTime: string | null;
  courts: string[];
  amountCents: number | null;
  confirmationCode: string | null;
  isCancellation: boolean;
  /** Fields we could not find; a non-empty list means a human should review. */
  missing: string[];
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const pad = (n: number) => String(n).padStart(2, '0');

function parseDate(s: string): string | null {
  let m = s.match(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/);
  if (m) return `${m[3]}-${pad(+m[1]!)}-${pad(+m[2]!)}`;
  m = s.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = s.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})\b/i);
  if (m) return `${m[3]}-${pad(MONTHS.indexOf(m[1]!.toLowerCase()) + 1)}-${pad(+m[2]!)}`;
  return null;
}

function to24h(h: string, min: string | undefined, ampm: string): string {
  let hour = Number(h) % 12;
  if (ampm.toLowerCase().startsWith('p')) hour += 12;
  return `${pad(hour)}:${min ?? '00'}`;
}

function parseTimes(s: string): { start: string | null; end: string | null } {
  const t = String.raw`(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)?`;
  const m = s.match(new RegExp(`${t}\\s*(?:-|–|—|to)\\s*${t}`, 'i'));
  if (m && (m[3] || m[6])) {
    const endAmpm = m[6] ?? m[3]!;
    const startAmpm = m[3] ?? endAmpm;
    return { start: to24h(m[1]!, m[2], startAmpm), end: to24h(m[4]!, m[5], endAmpm) };
  }
  const single = s.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i);
  return { start: single ? to24h(single[1]!, single[2], single[3]!) : null, end: null };
}

function parseCourts(s: string): string[] {
  const m = s.match(/\bcourts?\s*#?\s*((?:\d+\s*(?:,|&|and)?\s*)+)/i);
  if (!m) return [];
  return m[1]!.split(/\s*(?:,|&|and)\s*/i).map((x) => x.trim()).filter(Boolean);
}

function parseAmount(s: string): number | null {
  const m = s.match(/(?:total|amount|charged|paid|price)[^$\n]{0,30}\$\s?(\d{1,4}(?:,\d{3})*(?:\.\d{2})?)/i)
    ?? s.match(/\$\s?(\d{1,4}(?:,\d{3})*(?:\.\d{2})?)/);
  return m ? Math.round(Number(m[1]!.replace(/,/g, '')) * 100) : null;
}

function parseConfirmation(s: string): string | null {
  const m = s.match(/(?:confirmation|reservation|booking|receipt)\s*(?:#|no\.?|number|code|id)\s*:?\s*([A-Z0-9-]{4,})/i);
  return m ? m[1]! : null;
}

/**
 * Rule-based parser for club booking confirmation emails.
 * Anything in `missing` should go to a review queue (or an LLM fallback) rather than be guessed.
 */
export function parseBookingEmail(email: InboundEmail): ParsedBooking {
  const body = `${email.subject}\n${email.text}`;
  const club = findClubByText(`${email.from}\n${body}`);
  const date = parseDate(body);
  const { start, end } = parseTimes(body);
  const result: ParsedBooking = {
    clubId: club?.id ?? null,
    date,
    startTime: start,
    endTime: end,
    courts: parseCourts(body),
    amountCents: parseAmount(body),
    confirmationCode: parseConfirmation(body),
    isCancellation: /\b(cancel(?:l)?ed|cancellation)\b/i.test(email.subject),
    missing: [],
  };
  for (const k of ['clubId', 'date', 'startTime', 'endTime'] as const) {
    if (!result[k]) result.missing.push(k);
  }
  return result;
}
