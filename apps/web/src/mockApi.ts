// In-browser stand-in for the API, used by the demo build (VITE_DEMO=true). Sample data only.
import { CLUBS, PACIFIC, costPerPlayer, deriveStatuses, parseBookingEmail, zonedTimeToUtc, zonedYmd } from '@letplay/core';
import type { BookingRequest, InboundEmailRow, Player, Session, Team } from './api';

const KEY = 'letplay.demo.v1';
const teams: Team[] = [
  { id: 'slice-40', name: '3.5 Slice Girls 40+', league: 'USTA PNW Adult 40+' },
  { id: 'slice-18', name: '3.5 Slice Girls 18+', league: 'USTA PNW Adult 18+' },
];
const names = ['Alex Rivera', 'Brooke Tanaka', 'Casey Nguyen', 'Dana Okafor', 'Erin Lindqvist', 'Frankie Moreau',
  'Gia Patel', 'Harper Sato', 'Imani Brooks', 'Jordan Vega', 'Kai Morales', 'Logan Fischer'];
const positions = ['1st Doubles', '2nd Doubles', '3rd Doubles', '1st Singles', '2nd Singles / Doubles'];
const players: (Player & { teams: string[] })[] = [
  ...names.map((name, i) => ({
    id: `p${i + 1}`, name, role: i < 2 ? 'captain' : 'player',
    ntrp_rating: i === 5 ? '3.0 C' : '3.5 C', dynamic_rating: (3.45 - i * 0.04).toFixed(2),
    preferred_position: positions[i % positions.length]!, venmo: `@${name.replace(' ', '-')}`,
    teams: i % 3 === 2 ? ['slice-40'] : ['slice-40', 'slice-18'],
  })),
  { id: 'coach', name: 'Morgan Ellis', role: 'coach', ntrp_rating: null, dynamic_rating: null, preferred_position: 'Coach', venmo: null, teams: ['slice-40', 'slice-18'] },
];

interface Store { rsvps: Record<string, Record<string, 'yes' | 'no' | 'maybe'>>; requests: BookingRequest[]; inbox: InboundEmailRow[] }

const at = (base: Date, addDays: number, h: number, m: number) => {
  const { y, m: mo, d } = zonedYmd(base, PACIFIC);
  const day = new Date(Date.UTC(y, mo - 1, d + addDays));
  return zonedTimeToUtc(day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate(), h, m, PACIFIC);
};

/** Weekly pattern around today: Sun Eastside 7:30, Wed Gorin 5:30 (40+); Thu Amy Yee 6:00 (18+). */
function baseSessions(now: Date) {
  const dow = new Date(at(now, 0, 12, 0)).getUTCDay();
  const out: (Omit<Session, 'status' | 'rsvps' | 'attending' | 'cost_per_player_cents'> & { team: string })[] = [];
  for (let w = -2; w <= 4; w++) {
    const sun = w * 7 - dow;
    const add = (team: string, club: string, off: number, h: number, mi: number, courts: string[], cost: number, type: string) => {
      const start = at(now, sun + off, h, mi), end = new Date(start.getTime() + 2 * 3600_000);
      const c = CLUBS[club]!;
      out.push({ id: `${team}-${club}-${start.getTime()}`, team, club_id: club, club_name: c.name, address: c.address,
        starts_at: start.toISOString(), ends_at: end.toISOString(), courts, session_type: type, notes: null,
        cost_total_cents: cost, cancelled: false });
    };
    add('slice-40', 'eastside', 0, 7, 30, ['1', '2'], 11200, 'Team practice');
    add('slice-40', 'gorin_tukwila', 3, 17, 30, [], 5600, 'Team practice');
    add('slice-18', 'aytc', 4, 18, 0, ['3'], 4800, 'Open hit & doubles');
  }
  return out;
}

function load(): Store {
  try { const s = localStorage.getItem(KEY); if (s) return JSON.parse(s); } catch { /* private mode */ }
  const now = new Date();
  const rsvps: Store['rsvps'] = {};
  baseSessions(now).forEach((s, i) => {
    rsvps[s.id] = {};
    players.filter((p) => p.teams.includes(s.team) && p.role !== 'coach').forEach((p, j) => {
      const r = (i * 7 + j * 3) % 10;
      if (r < 6) rsvps[s.id]![p.id] = 'yes'; else if (r < 7) rsvps[s.id]![p.id] = 'maybe'; else if (r < 8) rsvps[s.id]![p.id] = 'no';
    });
  });
  const ymd = (d: number) => { const { y, m, d: dd } = zonedYmd(at(now, d, 12, 0), PACIFIC); return `${y}-${String(m).padStart(2, '0')}-${String(dd).padStart(2, '0')}`; };
  const sample = {
    from: 'noreply@eastside.example', subject: 'Reservation confirmation - Eastside Tennis Center',
    text: `Date: ${new Date(at(now, 9, 12, 0)).toLocaleDateString('en-US', { timeZone: PACIFIC, month: 'long', day: 'numeric', year: 'numeric' })}\nTime: 7:30 AM - 9:30 AM\nCourts 1 & 2\nTotal charged: $112.00\nConfirmation #: ETC-48213`,
  };
  return {
    rsvps,
    requests: [
      { id: 'r1', team_id: 'slice-40', club_id: 'aytc', play_date: ymd(6), start_time: '17:30', end_time: '19:30', courts_wanted: 1, status: 'pending', attempts: 0, last_error: null },
      { id: 'r2', team_id: 'slice-40', club_id: 'boeing', play_date: ymd(2), start_time: '18:00', end_time: '20:00', courts_wanted: 2, status: 'booked', attempts: 1, last_error: null },
    ],
    inbox: [
      { id: 'e1', received_at: at(now, -1, 9, 12).toISOString(), from_addr: sample.from, subject: sample.subject, status: 'applied', parsed: { ...parseBookingEmail(sample), reason: '' } },
      { id: 'e2', received_at: at(now, -2, 14, 3).toISOString(), from_addr: 'front-desk@gorin.example', subject: 'Your Gorin booking', status: 'needs_review', parsed: { reason: 'missing endTime' } },
    ],
  };
}
let store = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* ignore */ } };
const delay = <T,>(v: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(v)), 120));

export const mockApi = {
  teams: () => delay(teams),
  players: (team: string) => delay(players.filter((p) => p.teams.includes(team)).map(({ teams: _t, ...p }) => p)),
  sessions: (team: string) => {
    const now = new Date();
    const list = baseSessions(now).filter((s) => s.team === team)
      .map((s) => ({ ...s, startsAt: new Date(s.starts_at), endsAt: new Date(s.ends_at) }));
    return delay(deriveStatuses(list, now).map(({ startsAt: _a, endsAt: _b, team: _t, ...s }) => {
      const rsvps = store.rsvps[s.id] ?? {};
      const attending = Object.values(rsvps).filter((v) => v === 'yes').length;
      return { ...s, rsvps, attending, cost_per_player_cents: costPerPlayer(s.cost_total_cents, attending) } as Session;
    }));
  },
  rsvp: async (session: string, player: string, response: string) => {
    (store.rsvps[session] ??= {})[player] = response as 'yes' | 'no' | 'maybe';
    save(); return delay({ ok: true });
  },
  bookingRequests: () => delay(store.requests),
  createBookingRequest: (b: Omit<BookingRequest, 'id' | 'status' | 'attempts' | 'last_error'>) => {
    const r: BookingRequest = { ...b, id: `r${Date.now()}`, status: 'pending', attempts: 0, last_error: null };
    store.requests.push(r); store.requests.sort((a, z) => a.play_date.localeCompare(z.play_date)); save(); return delay(r);
  },
  inbound: () => delay(store.inbox),
  reset: () => { try { localStorage.removeItem(KEY); } catch { /* ignore */ } store = load(); },
};
