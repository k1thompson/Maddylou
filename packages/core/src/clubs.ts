import { PACIFIC, zonedTimeToUtc } from './time.js';

export interface ClubConfig {
  id: string;
  name: string;
  address: string;
  /** Names a confirmation email might use for this venue. */
  aliases: string[];
  /** Courts for a date open this many days ahead... */
  daysAhead: number;
  /** ...at this Pacific wall-clock time. */
  releaseTime: { hour: number; minute: number };
  /**
   * false = taken from notes, not confirmed against the club's published policy.
   * The sniper refuses to book live for unverified clubs.
   */
  verified: boolean;
  notes?: string;
}

// TODO(captain): confirm each club's booking window against its own policy page, then set verified: true.
export const CLUBS: Record<string, ClubConfig> = {
  aytc: {
    id: 'aytc',
    name: 'Amy Yee Tennis Center',
    address: '2000 Martin Luther King Jr Way S, Seattle, WA 98144',
    aliases: ['amy yee', 'aytc'],
    daysAhead: 7,
    releaseTime: { hour: 9, minute: 10 },
    verified: false,
  },
  boeing: {
    id: 'boeing',
    name: 'Boeing Tennis Club',
    address: '',
    aliases: ['boeing'],
    daysAhead: 7,
    releaseTime: { hour: 12, minute: 0 },
    verified: false,
  },
  uw_nordstrom: {
    id: 'uw_nordstrom',
    name: 'Nordstrom Tennis Center (UW)',
    address: '3910 Montlake Blvd NE, Seattle, WA 98195',
    aliases: ['nordstrom tennis', 'uw nordstrom', 'nordstrom tc'],
    daysAhead: 7, // notes say 7-day (members) / 6-day windows
    releaseTime: { hour: 0, minute: 0 }, // unknown: fill in
    verified: false,
  },
  eastside: {
    id: 'eastside',
    name: 'Eastside Tennis Center',
    address: '10822 117th Pl NE, Kirkland, WA 98033',
    aliases: ['eastside tennis', 'eastside tc'],
    daysAhead: 7,
    releaseTime: { hour: 0, minute: 0 },
    verified: false,
  },
  gorin_tukwila: {
    id: 'gorin_tukwila',
    name: 'Gorin Tennis Academy - Tukwila',
    address: '5830 Segale Park Drive C, Tukwila, WA 98188',
    aliases: ['gorin'],
    daysAhead: 7,
    releaseTime: { hour: 0, minute: 0 },
    verified: false,
  },
};

/** The instant courts for `playDate` (YYYY-MM-DD, Pacific) become bookable. */
export function releaseInstant(club: ClubConfig, playDate: string): Date {
  const [y, m, d] = playDate.split('-').map(Number) as [number, number, number];
  const release = new Date(Date.UTC(y, m - 1, d - club.daysAhead));
  return zonedTimeToUtc(
    release.getUTCFullYear(), release.getUTCMonth() + 1, release.getUTCDate(),
    club.releaseTime.hour, club.releaseTime.minute, PACIFIC
  );
}

export function findClubByText(text: string): ClubConfig | undefined {
  const t = text.toLowerCase();
  return Object.values(CLUBS).find((c) => c.aliases.some((a) => t.includes(a)));
}
