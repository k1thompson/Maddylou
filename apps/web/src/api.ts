export interface Team { id: string; name: string; league: string | null }
export interface Player { id: string; name: string; role: string; ntrp_rating: string | null; dynamic_rating: string | null; preferred_position: string | null; venmo: string | null }
export type Status = 'completed' | 'in_progress' | 'next' | 'upcoming' | 'cancelled';
export interface Session {
  id: string; club_id: string; club_name: string; address: string | null;
  starts_at: string; ends_at: string; courts: string[]; session_type: string; notes: string | null;
  cost_total_cents: number; cancelled: boolean; status: Status;
  rsvps: Record<string, 'yes' | 'no' | 'maybe'>; attending: number; cost_per_player_cents: number | null;
}
export interface BookingRequest { id: string; team_id: string; club_id: string; play_date: string; start_time: string; end_time: string; courts_wanted: number; status: string; attempts: number; last_error: string | null }
export interface InboundEmailRow { id: string; received_at: string; from_addr: string; subject: string; status: string; parsed: { reason?: string } }

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, { headers: { 'content-type': 'application/json' }, ...init });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return res.json() as Promise<T>;
}

const realApi = {
  teams: () => req<Team[]>('/api/teams'),
  players: (team: string) => req<Player[]>(`/api/teams/${team}/players`),
  sessions: (team: string) => req<Session[]>(`/api/teams/${team}/sessions`),
  rsvp: (session: string, player: string, response: string) =>
    req(`/api/sessions/${session}/rsvps/${player}`, { method: 'PUT', body: JSON.stringify({ response }) }),
  bookingRequests: () => req<BookingRequest[]>('/api/booking-requests'),
  createBookingRequest: (b: Omit<BookingRequest, 'id' | 'status' | 'attempts' | 'last_error'>) =>
    req<BookingRequest>('/api/booking-requests', { method: 'POST', body: JSON.stringify(b) }),
  inbound: () => req<InboundEmailRow[]>('/api/inbound-emails'),
};

import { mockApi } from './mockApi';
export const isDemo = import.meta.env.VITE_DEMO === 'true';
export const api: typeof realApi = isDemo ? mockApi : realApi;
export const resetDemo = () => mockApi.reset();
