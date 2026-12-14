/** Wall-clock time in an IANA zone -> UTC Date, without a date library. */
export function zonedTimeToUtc(
  y: number, m: number, d: number, h: number, min: number, timeZone: string
): Date {
  const guess = Date.UTC(y, m - 1, d, h, min);
  // Two passes handle DST transitions correctly.
  let ts = guess - tzOffsetMs(new Date(guess), timeZone);
  ts = guess - tzOffsetMs(new Date(ts), timeZone);
  return new Date(ts);
}

/** Offset (ms) of `timeZone` from UTC at instant `date`. */
export function tzOffsetMs(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone, hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
  return asUtc - Math.floor(date.getTime() / 1000) * 1000;
}

/** Calendar date (y, m, d) of `date` as seen in `timeZone`. */
export function zonedYmd(date: Date, timeZone: string): { y: number; m: number; d: number } {
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' })
    .format(date).split('-').map(Number);
  return { y: y!, m: m!, d: d! };
}

export const PACIFIC = 'America/Los_Angeles';
