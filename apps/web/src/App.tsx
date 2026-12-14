import { useCallback, useEffect, useState } from 'react';
import { CLUBS, formatCents, releaseInstant } from '@letplay/core';
import { api, isDemo, resetDemo, type BookingRequest, type InboundEmailRow, type Player, type Session, type Team } from './api';

type Tab = 'schedule' | 'roster' | 'sniper' | 'inbox';
const TABS: { id: Tab; label: string }[] = [
  { id: 'schedule', label: 'Schedule' }, { id: 'roster', label: 'Roster' },
  { id: 'sniper', label: 'Court sniper' }, { id: 'inbox', label: 'Bookings inbox' },
];
const PT = 'America/Los_Angeles';
const fmt = (iso: string, o: Intl.DateTimeFormatOptions) => new Date(iso).toLocaleString('en-US', { timeZone: PT, ...o });
const fmtTime = (iso: string) => fmt(iso, { hour: 'numeric', minute: '2-digit' });
const STATUS = { completed: 'Done', in_progress: 'On court now', next: 'Next up', upcoming: 'Upcoming', cancelled: 'Cancelled' };
const initials = (n: string) => n.split(/\s+/).map((w) => w[0]).slice(0, 2).join('');
const tabFromHash = (): Tab => (TABS.find((t) => `#${t.id}` === location.hash)?.id ?? 'schedule');
const store = {
  get: (k: string) => { try { return localStorage.getItem(k) ?? ''; } catch { return ''; } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } },
};

export function App() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [team, setTeam] = useState(() => store.get('letplay.team'));
  const [tab, setTab] = useState<Tab>(tabFromHash);
  const [me, setMe] = useState(() => store.get('letplay.me'));
  const [players, setPlayers] = useState<Player[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.teams().then((t) => { setTeams(t); setTeam((cur) => (t.some((x) => x.id === cur) ? cur : t.find((x) => x.id.includes('40'))?.id ?? t[0]?.id ?? '')); })
      .catch((e) => setError(String(e)));
    const onHash = () => setTab(tabFromHash());
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);
  const loadSessions = useCallback(() => (team ? api.sessions(team).then(setSessions).catch((e) => setError(String(e))) : undefined), [team]);
  useEffect(() => {
    if (!team) return;
    store.set('letplay.team', team);
    api.players(team).then((p) => { setPlayers(p); if (isDemo) setMe((cur) => cur || p.find((x) => x.role === 'captain')?.id || ''); })
      .catch((e) => setError(String(e)));
    loadSessions();
  }, [team, loadSessions]);
  useEffect(() => { store.set('letplay.me', me); }, [me]);

  const rsvp = async (id: string, response: string) => { await api.rsvp(id, me, response); await loadSessions(); };
  const next = sessions.find((s) => s.status === 'next' || s.status === 'in_progress');
  const teamName = teams.find((t) => t.id === team)?.name ?? '';
  const go = (t: Tab) => { history.replaceState(null, '', `#${t}`); setTab(t); };

  return (
    <>
      <header className="court">
        <CourtLines />
        <div className="bar">
          <span className="logo">LetPlay</span>
          <label className="pick"><span>Team</span>
            <select id="team" value={team} onChange={(e) => setTeam(e.target.value)}>
              {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </label>
          <label className="pick"><span>I am</span>
            <select id="me" value={me} onChange={(e) => setMe(e.target.value)}>
              <option value="">Choose your name</option>
              {players.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
        </div>
        {next ? <Hero s={next} me={me} players={players} onRsvp={rsvp} teamName={teamName} /> :
          <div className="hero"><h1>{teamName}</h1><p>No practice on the calendar yet.</p></div>}
      </header>

      <nav className="tabs" aria-label="Sections">
        {TABS.map((t) => (
          <button key={t.id} aria-current={tab === t.id ? 'page' : undefined} onClick={() => go(t.id)}>{t.label}</button>
        ))}
      </nav>

      <main>
        {isDemo && (
          <p className="demo">Demo with sample players. Your taps are saved in this browser only.{' '}
            <button className="link" onClick={() => { resetDemo(); location.reload(); }}>Reset demo</button></p>
        )}
        {error && <p className="error">{error}</p>}
        {tab === 'schedule' && <Schedule sessions={sessions} me={me} players={players} onRsvp={rsvp} />}
        {tab === 'roster' && <Roster players={players} sessions={sessions} />}
        {tab === 'sniper' && team && <Sniper team={team} />}
        {tab === 'inbox' && <Inbox />}
      </main>
    </>
  );
}

function CourtLines() {
  // Half a doubles court seen from above: baseline, singles sidelines, service line, centre line, net.
  return (
    <svg className="lines" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="6">
        <rect x="80" y="40" width="1040" height="340" />
        <line x1="80" y1="85" x2="1120" y2="85" /><line x1="80" y1="335" x2="1120" y2="335" />
        <line x1="760" y1="85" x2="760" y2="335" /><line x1="760" y1="210" x2="1120" y2="210" />
        <line x1="80" y1="205" x2="100" y2="205" />
      </g>
      <line x1="1120" y1="20" x2="1120" y2="400" stroke="currentColor" strokeWidth="10" strokeDasharray="2 10" />
    </svg>
  );
}

function RsvpButtons({ s, me, onRsvp }: { s: Session; me: string; onRsvp: (id: string, r: string) => void }) {
  if (!me) return <p className="hint">Choose your name above to RSVP.</p>;
  return (
    <div className="rsvp" role="group" aria-label="Your RSVP">
      {([['yes', "I'm in"], ['maybe', 'Maybe'], ['no', 'Out']] as const).map(([r, label]) => (
        <button key={r} className={r} aria-pressed={s.rsvps[me] === r} onClick={() => onRsvp(s.id, r)}>{label}</button>
      ))}
    </div>
  );
}

function Who({ s, players }: { s: Session; players: Player[] }) {
  const inn = players.filter((p) => s.rsvps[p.id] === 'yes');
  const maybe = players.filter((p) => s.rsvps[p.id] === 'maybe');
  return (
    <div className="who">
      {inn.map((p) => <span key={p.id} className="chip" title={p.name}>{initials(p.name)}</span>)}
      {maybe.map((p) => <span key={p.id} className="chip maybe" title={`${p.name} (maybe)`}>{initials(p.name)}</span>)}
    </div>
  );
}

function Hero({ s, me, players, onRsvp, teamName }: { s: Session; me: string; players: Player[]; onRsvp: (id: string, r: string) => void; teamName: string }) {
  return (
    <div className="hero">
      <p className="kicker">{teamName} · {STATUS[s.status]}</p>
      <h1>{fmt(s.starts_at, { weekday: 'long', month: 'short', day: 'numeric' })}<br />{fmtTime(s.starts_at)}–{fmtTime(s.ends_at)}</h1>
      <p className="where">
        {s.club_name}{s.courts.length > 0 && ` · Court${s.courts.length > 1 ? 's' : ''} ${s.courts.join(' & ')}`}<br />
        {s.address && <a href={`https://maps.google.com/?q=${encodeURIComponent(s.address)}`} target="_blank" rel="noreferrer">{s.address}</a>}
      </p>
      <div className="score">
        <div><b>{s.attending}</b><span>in</span></div>
        <div><b>{s.cost_per_player_cents != null ? formatCents(s.cost_per_player_cents) : '—'}</b><span>each</span></div>
        <div><b>{formatCents(s.cost_total_cents)}</b><span>court total</span></div>
      </div>
      <RsvpButtons s={s} me={me} onRsvp={onRsvp} />
      <Who s={s} players={players} />
    </div>
  );
}

function Schedule({ sessions, me, players, onRsvp }: { sessions: Session[]; me: string; players: Player[]; onRsvp: (id: string, r: string) => void }) {
  const [showPast, setShowPast] = useState(false);
  const visible = sessions.filter((s) => (showPast || s.status !== 'completed') && s.status !== 'next' && s.status !== 'in_progress');
  return (
    <section>
      <div className="head">
        <h2>Coming up</h2>
        <label className="check"><input id="show-past" type="checkbox" checked={showPast} onChange={(e) => setShowPast(e.target.checked)} /> Show past</label>
      </div>
      {visible.length === 0 && <p className="hint">Nothing else scheduled.</p>}
      <ol className="list">
        {visible.map((s) => (
          <li key={s.id} className={`card ${s.status}`}>
            <div className="date">
              <span>{fmt(s.starts_at, { weekday: 'short' })}</span>
              <b>{fmt(s.starts_at, { day: 'numeric' })}</b>
              <span>{fmt(s.starts_at, { month: 'short' })}</span>
            </div>
            <div className="body">
              <div className="top">
                <strong>{fmtTime(s.starts_at)}–{fmtTime(s.ends_at)} · {s.club_name}</strong>
                {s.status !== 'upcoming' && <span className="badge">{STATUS[s.status]}</span>}
              </div>
              <p className="meta">
                {s.session_type}{s.courts.length > 0 && ` · Court${s.courts.length > 1 ? 's' : ''} ${s.courts.join(' & ')}`}
                {' · '}{s.attending} in{s.cost_per_player_cents != null && ` · ${formatCents(s.cost_per_player_cents)} each`}
              </p>
              <Who s={s} players={players} />
              {s.status === 'upcoming' && <RsvpButtons s={s} me={me} onRsvp={onRsvp} />}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Roster({ players, sessions }: { players: Player[]; sessions: Session[] }) {
  const upcoming = sessions.filter((s) => s.status !== 'completed' && s.status !== 'cancelled');
  return (
    <section>
      <div className="head"><h2>{players.length} on the roster</h2></div>
      <div className="scroll">
        <table className="stack">
          <thead><tr><th>Name</th><th>Rating</th><th>Dynamic</th><th>Plays</th><th>Next {upcoming.length} sessions</th></tr></thead>
          <tbody>
            {players.map((p) => (
              <tr key={p.id}>
                <td><span className="chip">{initials(p.name)}</span> {p.name}{p.role !== 'player' && <em> · {p.role}</em>}</td>
                <td>{p.ntrp_rating ?? ''}</td>
                <td>{p.dynamic_rating ?? ''}</td>
                <td>{p.preferred_position ?? ''}</td>
                <td className="dots">{upcoming.map((s) => <i key={s.id} className={s.rsvps[p.id] ?? 'none'} title={`${fmt(s.starts_at, { month: 'short', day: 'numeric' })}: ${s.rsvps[p.id] ?? 'no reply'}`} />)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint legend"><i className="yes" /> in <i className="maybe" /> maybe <i className="no" /> out <i className="none" /> no reply</p>
    </section>
  );
}

function until(t: Date) {
  const ms = t.getTime() - Date.now();
  if (ms <= 0) return 'open now';
  const h = Math.floor(ms / 3600_000), d = Math.floor(h / 24);
  return d >= 1 ? `opens in ${d}d ${h % 24}h` : `opens in ${h}h ${Math.floor((ms % 3600_000) / 60_000)}m`;
}

function Sniper({ team }: { team: string }) {
  const [requests, setRequests] = useState<BookingRequest[]>([]);
  const [form, setForm] = useState({ club_id: 'aytc', play_date: '', start_time: '17:30', end_time: '19:30', courts_wanted: 1 });
  const load = () => api.bookingRequests().then(setRequests);
  useEffect(() => { load(); }, []);
  const club = CLUBS[form.club_id]!;
  const opens = form.play_date ? releaseInstant(club, form.play_date) : null;
  const submit = async (e: React.FormEvent) => { e.preventDefault(); await api.createBookingRequest({ team_id: team, ...form }); await load(); };

  return (
    <section className="split">
      <form className="panel" onSubmit={submit}>
        <h2>Request a court</h2>
        <label htmlFor="club">Club</label>
        <select id="club" value={form.club_id} onChange={(e) => setForm({ ...form, club_id: e.target.value })}>
          {Object.values(CLUBS).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <label htmlFor="date">Date</label>
        <input id="date" type="date" required value={form.play_date} onChange={(e) => setForm({ ...form, play_date: e.target.value })} />
        <div className="row2">
          <div><label htmlFor="from">From</label><input id="from" type="time" required value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} /></div>
          <div><label htmlFor="to">To</label><input id="to" type="time" required value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} /></div>
          <div><label htmlFor="courts">Courts</label><input id="courts" type="number" min={1} max={4} value={form.courts_wanted} onChange={(e) => setForm({ ...form, courts_wanted: Number(e.target.value) })} /></div>
        </div>
        {opens && (
          <p className="opens">Booking opens <b>{opens.toLocaleString('en-US', { timeZone: PT, weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</b> PT
            {!club.verified && <span className="warn"> · window not yet confirmed for this club</span>}</p>
        )}
        <button className="primary" type="submit">Queue request</button>
      </form>
      <div>
        <h2>Queued</h2>
        {requests.length === 0 && <p className="hint">No requests yet.</p>}
        <ol className="list">
          {requests.map((r) => {
            const c = CLUBS[r.club_id];
            return (
              <li key={r.id} className={`card req ${r.status}`}>
                <div className="body">
                  <div className="top"><strong>{c?.name ?? r.club_id}</strong><span className="badge">{r.status}</span></div>
                  <p className="meta">{fmt(`${r.play_date}T12:00:00Z`, { weekday: 'short', month: 'short', day: 'numeric' })} · {r.start_time}–{r.end_time} · {r.courts_wanted} court{r.courts_wanted > 1 ? 's' : ''}
                    {c && r.status === 'pending' && ` · ${until(releaseInstant(c, r.play_date))}`}</p>
                  {r.last_error && <p className="meta warn">{r.last_error}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function Inbox() {
  const [rows, setRows] = useState<InboundEmailRow[]>([]);
  useEffect(() => { api.inbound().then(setRows); }, []);
  return (
    <section>
      <div className="head"><h2>Booking emails</h2></div>
      {rows.length === 0 && <p className="hint">Club confirmation emails sent to the bookings address show up here.</p>}
      <ol className="list">
        {rows.map((r) => (
          <li key={r.id} className={`card mail ${r.status}`}>
            <div className="body">
              <div className="top"><strong>{r.subject}</strong><span className="badge">{r.status === 'needs_review' ? 'Needs review' : r.status === 'applied' ? 'Added to schedule' : r.status}</span></div>
              <p className="meta">{r.from_addr} · {fmt(r.received_at, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}{r.parsed.reason && ` · ${r.parsed.reason}`}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
