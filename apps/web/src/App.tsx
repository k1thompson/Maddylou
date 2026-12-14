import { useCallback, useEffect, useState } from 'react';
import { CLUBS, formatCents, releaseInstant } from '@letplay/core';
import { api, type BookingRequest, type InboundEmailRow, type Player, type Session, type Team } from './api';

type Tab = 'schedule' | 'roster' | 'sniper' | 'inbox';
const PT = 'America/Los_Angeles';
const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-US', { timeZone: PT, weekday: 'short', month: 'short', day: 'numeric' });
const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString('en-US', { timeZone: PT, hour: 'numeric', minute: '2-digit' });
const STATUS_LABEL = { completed: 'Done', in_progress: 'On court now', next: 'Next up', upcoming: 'Upcoming', cancelled: 'Cancelled' };

export function App() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [team, setTeam] = useState<string>('');
  const [tab, setTab] = useState<Tab>('schedule');
  const [me, setMe] = useState<string>(() => localStorage.getItem('letplay.me') ?? '');
  const [players, setPlayers] = useState<Player[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.teams().then((t) => { setTeams(t); setTeam((cur) => cur || t[0]?.id || ''); }).catch((e) => setError(String(e)));
  }, []);
  useEffect(() => { if (team) api.players(team).then(setPlayers).catch((e) => setError(String(e))); }, [team]);
  useEffect(() => { localStorage.setItem('letplay.me', me); }, [me]);

  return (
    <div className="app">
      <header>
        <h1>LetPlay</h1>
        <select value={team} onChange={(e) => setTeam(e.target.value)} aria-label="Team">
          {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <select value={me} onChange={(e) => setMe(e.target.value)} aria-label="I am">
          <option value="">I am…</option>
          {players.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </header>
      <nav>
        {(['schedule', 'roster', 'sniper', 'inbox'] as Tab[]).map((t) => (
          <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
            {{ schedule: 'Schedule', roster: 'Roster', sniper: 'Court Sniper', inbox: 'Bookings inbox' }[t]}
          </button>
        ))}
      </nav>
      {error && <p className="error">{error}</p>}
      {team && tab === 'schedule' && <Schedule team={team} me={me} players={players} />}
      {tab === 'roster' && <Roster players={players} />}
      {team && tab === 'sniper' && <Sniper team={team} />}
      {tab === 'inbox' && <Inbox />}
    </div>
  );
}

function Schedule({ team, me, players }: { team: string; me: string; players: Player[] }) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [showPast, setShowPast] = useState(false);
  const load = useCallback(() => api.sessions(team).then(setSessions), [team]);
  useEffect(() => { load(); }, [load]);

  const visible = sessions.filter((s) => showPast || s.status !== 'completed');
  const rsvp = async (id: string, response: string) => { await api.rsvp(id, me, response); await load(); };

  return (
    <section>
      <label className="toggle"><input type="checkbox" checked={showPast} onChange={(e) => setShowPast(e.target.checked)} /> Show past sessions</label>
      {visible.length === 0 && <p>No upcoming sessions{showPast ? '' : ' (tick "Show past sessions" to see earlier ones)'}.</p>}
      {visible.map((s) => (
        <article key={s.id} className={`card status-${s.status}`}>
          <div className="row">
            <strong>{fmtDate(s.starts_at)} · {fmtTime(s.starts_at)}–{fmtTime(s.ends_at)}</strong>
            <span className="badge">{STATUS_LABEL[s.status]}</span>
          </div>
          <div>{s.club_name}{s.courts.length > 0 && ` · Court${s.courts.length > 1 ? 's' : ''} ${s.courts.join(' & ')}`}</div>
          {s.address && <a href={`https://maps.google.com/?q=${encodeURIComponent(s.address)}`} target="_blank" rel="noreferrer">{s.address}</a>}
          <div className="muted">
            {s.session_type} · {s.attending} in · {formatCents(s.cost_total_cents)} total
            {s.cost_per_player_cents != null && ` · ${formatCents(s.cost_per_player_cents)} each`}
          </div>
          {s.notes && <div className="muted">{s.notes}</div>}
          {me && !['completed', 'cancelled'].includes(s.status) && (
            <div className="rsvp">
              {(['yes', 'maybe', 'no'] as const).map((r) => (
                <button key={r} className={s.rsvps[me] === r ? `on ${r}` : ''} onClick={() => rsvp(s.id, r)}>{r === 'yes' ? "I'm in" : r === 'maybe' ? 'Maybe' : 'Out'}</button>
              ))}
            </div>
          )}
          <details>
            <summary>Who's coming</summary>
            <ul>{players.filter((p) => s.rsvps[p.id]).map((p) => <li key={p.id}>{p.name}: {s.rsvps[p.id]}</li>)}</ul>
          </details>
        </article>
      ))}
    </section>
  );
}

function Roster({ players }: { players: Player[] }) {
  return (
    <section>
      <table>
        <thead><tr><th>Name</th><th>Role</th><th>NTRP</th><th>Dynamic</th><th>Prefers</th></tr></thead>
        <tbody>
          {players.map((p) => (
            <tr key={p.id}><td>{p.name}</td><td>{p.role}</td><td>{p.ntrp_rating ?? '—'}</td><td>{p.dynamic_rating ?? '—'}</td><td>{p.preferred_position ?? '—'}</td></tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function Sniper({ team }: { team: string }) {
  const [requests, setRequests] = useState<BookingRequest[]>([]);
  const [form, setForm] = useState({ club_id: 'aytc', play_date: '', start_time: '17:30', end_time: '19:30', courts_wanted: 1 });
  const load = () => api.bookingRequests().then(setRequests);
  useEffect(() => { load(); }, []);
  const club = CLUBS[form.club_id]!;
  const opens = form.play_date ? releaseInstant(club, form.play_date) : null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createBookingRequest({ team_id: team, ...form });
    await load();
  };

  return (
    <section>
      <form className="card" onSubmit={submit}>
        <h2>Request a court</h2>
        <label>Club <select value={form.club_id} onChange={(e) => setForm({ ...form, club_id: e.target.value })}>
          {Object.values(CLUBS).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select></label>
        <label>Date <input type="date" required value={form.play_date} onChange={(e) => setForm({ ...form, play_date: e.target.value })} /></label>
        <label>From <input type="time" required value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} /></label>
        <label>To <input type="time" required value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} /></label>
        <label>Courts <input type="number" min={1} max={4} value={form.courts_wanted} onChange={(e) => setForm({ ...form, courts_wanted: Number(e.target.value) })} /></label>
        {opens && <p className="muted">Booking opens {opens.toLocaleString('en-US', { timeZone: PT, dateStyle: 'medium', timeStyle: 'short' })} PT{!club.verified && ' (window not yet verified for this club)'}</p>}
        <button type="submit">Queue request</button>
      </form>
      <table>
        <thead><tr><th>Club</th><th>Date</th><th>Time</th><th>Status</th><th>Note</th></tr></thead>
        <tbody>{requests.map((r) => (
          <tr key={r.id}><td>{CLUBS[r.club_id]?.name ?? r.club_id}</td><td>{r.play_date.slice(0, 10)}</td><td>{r.start_time.slice(0, 5)}–{r.end_time.slice(0, 5)}</td><td>{r.status}</td><td>{r.last_error ?? ''}</td></tr>
        ))}</tbody>
      </table>
    </section>
  );
}

function Inbox() {
  const [rows, setRows] = useState<InboundEmailRow[]>([]);
  useEffect(() => { api.inbound().then(setRows); }, []);
  return (
    <section>
      {rows.length === 0 && <p>No booking emails received yet.</p>}
      <table>
        <tbody>{rows.map((r) => (
          <tr key={r.id}><td>{new Date(r.received_at).toLocaleString('en-US', { timeZone: PT })}</td><td>{r.subject}</td><td>{r.status}</td><td className="muted">{r.parsed.reason}</td></tr>
        ))}</tbody>
      </table>
    </section>
  );
}
