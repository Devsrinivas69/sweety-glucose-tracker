import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity, ArrowDownRight, ArrowUpRight, CalendarDays, Check, ChevronDown,
  Clock3, Droplet, HeartPulse, LogOut, Plus, Pencil, ShieldCheck, Trash2, X
} from 'lucide-react';
import {
  CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts';
import { api, localDateString } from './api.js';

const SLOT_OPTIONS = [
  { value: 'morning', label: 'Morning (fasting)', short: 'Morning' },
  { value: 'after_breakfast', label: 'After breakfast', short: 'After breakfast' },
  { value: 'after_lunch', label: 'After lunch', short: 'After lunch' },
  { value: 'after_dinner', label: 'After dinner', short: 'After dinner' }
];
const EMPTY_FORM = { date: localDateString(), slot: 'morning', value: '' };

function formatDate(value, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en-IN', { ...options, timeZone: 'Asia/Kolkata' }).format(new Date(`${String(value).slice(0, 10)}T00:00:00`));
}

function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const submit = async (event) => {
    event.preventDefault(); setError(''); setLoading(true);
    try {
      const result = await api(`/auth/${mode === 'login' ? 'login' : 'register'}`, {
        method: 'POST', body: JSON.stringify(form)
      });
      onAuthenticated(result);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };
  return (
    <main className="auth-page">
      <div className="auth-art">
        <div className="brand brand-light"><span className="brand-mark"><Activity size={19} /></span> sweety</div>
        <div className="art-copy">
          <span className="eyebrow light-eyebrow">YOUR HEALTH, IN RHYTHM</span>
          <h1>A little more<br /><em>in tune</em> with you.</h1>
          <p>A calmer way to understand your daily glucose patterns, one reading at a time.</p>
          <div className="art-stats"><div><strong>4×</strong><span>daily check-ins</span></div><div><strong>1 place</strong><span>for your progress</span></div></div>
        </div>
        <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
        <div className="art-footnote"><ShieldCheck size={14} /> Your readings stay private to your account.</div>
      </div>
      <div className="auth-panel">
        <div className="auth-mobile-brand brand"><span className="brand-mark"><Activity size={18} /></span> sweety</div>
        <div className="auth-box">
          <span className="eyebrow">WELCOME {mode === 'login' ? 'BACK' : 'ABOARD'}</span>
          <h2>{mode === 'login' ? 'Sign in to Sweety' : 'Create your account'}</h2>
          <p className="muted">{mode === 'login' ? 'Your daily health picture, right where you left it.' : 'Start building a clearer picture of your health.'}</p>
          <form onSubmit={submit} className="auth-form">
            {mode === 'register' && <label>Full name<input autoComplete="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your name" required minLength="2" /></label>}
            <label>Email address<input type="email" autoComplete="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" required /></label>
            <label>Password<input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" required minLength="8" /></label>
            {error && <div className="alert error-alert" role="alert">{error}</div>}
            <button className="primary-button full-button" disabled={loading}>{loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'} <span>→</span></button>
          </form>
          <div className="auth-switch">{mode === 'login' ? 'New to Sweety?' : 'Already have an account?'} <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}> {mode === 'login' ? 'Create an account' : 'Sign in'}</button></div>
        </div>
        <div className="auth-legal">By continuing, you agree to use Sweety as a personal tracking tool, not a medical diagnosis service.</div>
      </div>
    </main>
  );
}

function StatCard({ label, value, unit, icon: Icon, tone, detail }) {
  return <div className={`stat-card ${tone}`}><div className="stat-top"><span>{label}</span><span className="stat-icon"><Icon size={17} /></span></div><div className="stat-value">{value}<small>{unit}</small></div><div className="stat-detail">{detail}</div></div>;
}

function ReportCard({ title, range, report, highlight }) {
  return <section className={`report-card ${highlight ? 'report-highlight' : ''}`}>
    <div className="report-heading"><div><h3>{title}</h3><p>{range}</p></div><span className="report-count">{report?.count ?? 0} readings</span></div>
    <div className="report-values">
      <div><span>Highest</span><strong>{report?.highest ?? '—'}<small>{report?.highest == null ? '' : ' mg/dL'}</small></strong></div>
      <div><span>Lowest</span><strong>{report?.lowest ?? '—'}<small>{report?.lowest == null ? '' : ' mg/dL'}</small></strong></div>
      <div><span>Average</span><strong>{report?.average ?? '—'}<small>{report?.average == null ? '' : ' mg/dL'}</small></strong></div>
    </div>
    {report?.count === 0 && <p className="empty-report">No readings in this period yet.</p>}
  </section>;
}

function ReadingModal({ initial, onClose, onSave, saving, error }) {
  const [form, setForm] = useState(initial || EMPTY_FORM);
  const [localError, setLocalError] = useState('');
  const submit = async (event) => {
    event.preventDefault(); setLocalError('');
    const value = Number(form.value);
    if (form.value === '') return setLocalError('Please enter a glucose value.');
    if (!Number.isInteger(value) || value < 40 || value > 600) return setLocalError('Value must be between 40 and 600 mg/dl.');
    if (form.date > localDateString()) return setLocalError('Date cannot be in the future.');
    await onSave({ ...form, value });
  };
  return <div className="modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <section className="modal" role="dialog" aria-modal="true" aria-labelledby="reading-modal-title">
      <div className="modal-heading"><div><span className="eyebrow">DAILY CHECK-IN</span><h2 id="reading-modal-title">{initial?.id ? 'Edit reading' : 'Add a reading'}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={19} /></button></div>
      <form onSubmit={submit} className="reading-form" noValidate>
        <label>Date<input type="date" max={localDateString()} value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required /></label>
        <label>Time slot<select value={form.slot} onChange={e => setForm({ ...form, slot: e.target.value })}>{SLOT_OPTIONS.map(slot => <option key={slot.value} value={slot.value}>{slot.label}</option>)}</select></label>
        <label>Blood glucose value <span className="field-unit">mg/dL</span><div className="value-input"><input autoFocus type="number" min="40" max="600" step="1" value={form.value} onChange={e => setForm({ ...form, value: e.target.value })} placeholder="e.g. 105" required /><Droplet size={19} /></div></label>
        {(localError || error) && <div className="alert error-alert" role="alert">{localError || error}</div>}
        <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button" disabled={saving}>{saving ? 'Saving…' : initial?.id ? 'Save changes' : 'Add reading'} <Check size={16} /></button></div>
      </form>
    </section>
  </div>;
}

function Dashboard({ token, user, onLogout }) {
  const [date, setDate] = useState(localDateString());
  const [reports, setReports] = useState(null);
  const [readings, setReadings] = useState([]);
  const [trendReadings, setTrendReadings] = useState([]);
  const [modal, setModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState('');
  const [pageError, setPageError] = useState('');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true); setPageError('');
    try {
      const first = `${date.slice(0, 7)}-01`;
      const [reportData, readingData, trendData] = await Promise.all([
        api(`/reports?date=${date}`, { token }),
        api(`/readings?from=${date}&to=${date}&page=1&limit=10`, { token }),
        api(`/readings?from=${first}&to=${date}&page=1&limit=100`, { token })
      ]);
      setReports(reportData); setReadings(readingData.readings); setTrendReadings(trendData.readings);
    } catch (error) {
      if (error.status === 401) onLogout();
      else setPageError(error.message);
    } finally { setLoading(false); }
  }, [date, token, onLogout]);

  useEffect(() => { refresh(); }, [refresh]);

  const chartData = useMemo(() => {
    const days = new Map();
    [...trendReadings].reverse().forEach(reading => {
      const day = reading.date.slice(0, 10);
      if (!days.has(day)) days.set(day, { date: day, label: new Date(`${day}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) });
      const point = days.get(day);
      point[reading.slot] = Number(reading.value);
      point.average = SLOT_OPTIONS.map(s => point[s.value]).filter(Number.isFinite).reduce((a, b, _, arr) => a + b / arr.length, 0);
    });
    return [...days.values()];
  }, [trendReadings]);

  const openCreate = () => { setActionError(''); setModal({ date, slot: SLOT_OPTIONS.find(s => !readings.some(r => r.slot === s.value))?.value || 'morning', value: '' }); };
  const saveReading = async (payload) => {
    setSaving(true); setActionError('');
    try {
      if (payload.id) await api(`/readings/${payload.id}`, { token, method: 'PATCH', body: JSON.stringify(payload) });
      else await api('/readings', { token, method: 'POST', body: JSON.stringify(payload) });
      setModal(null); setNotice(payload.id ? 'Reading updated.' : 'Reading added.');
      await refresh();
    } catch (error) { setActionError(error.message); }
    finally { setSaving(false); }
  };
  const removeReading = async (reading) => {
    if (!window.confirm(`Delete the ${SLOT_OPTIONS.find(s => s.value === reading.slot)?.label || 'selected'} reading?`)) return;
    try { await api(`/readings/${reading.id}`, { token, method: 'DELETE' }); setNotice('Reading deleted.'); await refresh(); }
    catch (error) { setPageError(error.message); }
  };

  const daily = reports?.daily;
  const rangeText = reports?.monthToDate ? `${formatDate(reports.monthToDate.from, { day: 'numeric', month: 'short' })} – ${formatDate(reports.monthToDate.to)}` : '';
  const previousRange = reports?.monthly ? `${formatDate(reports.monthly.from, { day: 'numeric', month: 'short' })} – ${formatDate(reports.monthly.to)}` : '';

  return <div className="app-shell">
    <aside className="sidebar">
      <a href="#overview" className="brand" aria-label="Sweety overview"><span className="brand-mark"><Activity size={18} /></span> sweety</a>
      <div className="side-label">WORKSPACE</div>
      <a className="side-link active" href="#overview" aria-label="Overview"><Activity size={17} /> Overview</a>
      <a className="side-link" href="#readings" aria-label="Readings"><Droplet size={17} /> Readings</a>
      <a className="side-link" href="#reports" aria-label="Reports"><CalendarDays size={17} /> Reports</a>
      <div className="sidebar-bottom"><div className="privacy-card"><ShieldCheck size={17} /><div><strong>Your data is yours</strong><span>Only you can view your readings.</span></div></div><button className="profile-button" onClick={onLogout} aria-label={`Sign out ${user.name}`}><span className="avatar">{user.name?.slice(0, 1).toUpperCase()}</span><span className="profile-text"><strong>{user.name}</strong><small>{user.email}</small></span><LogOut size={16} /></button></div>
    </aside>
    <main className="main-content">
      <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <strong>Overview</strong></div><div className="topbar-right"><div className="today-pill"><span className="online-dot" /> Personal tracker</div><button className="mobile-logout" onClick={onLogout} aria-label="Sign out"><LogOut size={17} /></button></div></header>
      <div className="page-wrap" id="overview">
        <section className="welcome-row"><div><span className="eyebrow">YOUR DAILY OVERVIEW</span><h1>Good day, {user.name?.split(' ')[0] || 'there'}<span className="title-dot">.</span></h1><p>Every reading helps you see the bigger picture.</p></div><div className="date-control"><CalendarDays size={17} /><input aria-label="Report date" type="date" max={localDateString()} value={date} onChange={e => setDate(e.target.value)} /><ChevronDown className="date-chevron" size={15} /></div></section>
        {pageError && <div className="alert error-alert page-alert" role="alert">{pageError}<button onClick={refresh}>Retry</button></div>}
        {notice && <div className="alert success-alert page-alert" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={15} /></button></div>}
        <section className="metric-grid" aria-label="Daily statistics">
          <StatCard label={date === localDateString() ? "Today's average" : "Selected average"} value={daily?.average ?? '—'} unit={daily?.average == null ? '' : ' mg/dL'} icon={Activity} tone="mint" detail={daily?.count ? `Across ${daily.count} readings` : 'No readings recorded yet'} />
          <StatCard label="Highest reading" value={daily?.highest ?? '—'} unit={daily?.highest == null ? '' : ' mg/dL'} icon={ArrowUpRight} tone="peach" detail="For the selected date" />
          <StatCard label="Lowest reading" value={daily?.lowest ?? '—'} unit={daily?.lowest == null ? '' : ' mg/dL'} icon={ArrowDownRight} tone="lavender" detail="For the selected date" />
          <StatCard label="Readings logged" value={daily?.count ?? '—'} unit=" / 4" icon={Clock3} tone="sky" detail={`${Math.max(0, 4 - (daily?.count || 0))} check-ins remaining`} />
        </section>
        <section className="section-block" id="readings">
          <div className="section-heading"><div><span className="eyebrow">YOUR CHECK-INS</span><h2>Daily readings</h2><p>{formatDate(date)} <span className="muted-dot">·</span> {readings.length} of 4 slots filled</p></div><button className="primary-button add-button" onClick={openCreate} disabled={readings.length >= 4}><Plus size={17} /> Add reading</button></div>
          <div className="reading-panel">
            <div className="reading-panel-head"><span>TIME SLOT</span><span>GLUCOSE LEVEL</span><span>STATUS</span><span>ACTIONS</span></div>
            {loading ? <div className="table-empty">Loading your readings…</div> : readings.length === 0 ? <div className="empty-state"><div className="empty-icon"><Droplet size={22} /></div><strong>No readings for this day</strong><span>Start with your first check-in. You can add up to four each day.</span><button className="secondary-button" onClick={openCreate}><Plus size={15} /> Add first reading</button></div> : SLOT_OPTIONS.map(slot => {
              const reading = readings.find(r => r.slot === slot.value);
              return <div className={`reading-row ${reading ? '' : 'reading-row-empty'}`} key={slot.value}><div className="slot-name"><span className={`slot-dot ${reading ? 'filled' : ''}`} /><span>{slot.label}</span></div><div className="reading-value">{reading ? <><strong>{reading.value}</strong><small>mg/dL</small></> : <span className="not-recorded">Not recorded</span>}</div><div><span className={`status-chip ${reading ? 'status-done' : 'status-pending'}`}>{reading ? 'Recorded' : 'Pending'}</span></div><div className="row-actions">{reading ? <><button className="icon-button" aria-label={`Edit ${slot.label}`} onClick={() => { setActionError(''); setModal({ id: reading.id, date: reading.date.slice(0, 10), slot: reading.slot, value: String(reading.value) }); }}><Pencil size={15} /></button><button className="icon-button danger-icon" aria-label={`Delete ${slot.label}`} onClick={() => removeReading(reading)}><Trash2 size={15} /></button></> : <button className="text-action" onClick={() => { setActionError(''); setModal({ date, slot: slot.value, value: '' }); }}>Add <Plus size={13} /></button>}</div></div>;
            })}
            <div className="reading-panel-foot"><span><ShieldCheck size={14} /> Your readings are private and secure.</span><span>{daily?.count || 0}/4 daily entries</span></div>
          </div>
        </section>
        <section className="section-block reports-section" id="reports">
          <div className="section-heading compact-heading"><div><span className="eyebrow">ZOOM OUT</span><h2>Your reports</h2><p>See how your readings are adding up over time.</p></div></div>
          <div className="reports-grid"><ReportCard title="Daily report" range={formatDate(date)} report={reports?.daily} highlight /><ReportCard title="Month to date" range={rangeText} report={reports?.monthToDate} /><ReportCard title="Previous month" range={previousRange} report={reports?.monthly} /></div>
        </section>
        <section className="section-block trend-section"><div className="section-heading compact-heading"><div><span className="eyebrow">YOUR PATTERN</span><h2>Monthly glucose trend</h2><p>Daily average from the beginning of this month to your selected date.</p></div></div><div className="chart-card">{chartData.length === 0 ? <div className="chart-empty"><Activity size={22} /><strong>Your trend will appear here</strong><span>Add readings to start seeing your pattern.</span></div> : <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><LineChart data={chartData} margin={{ top: 12, right: 16, left: -16, bottom: 2 }}><CartesianGrid stroke="#e9eeea" strokeDasharray="3 5" vertical={false} /><XAxis dataKey="label" tick={{ fill: '#8a9690', fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis domain={['dataMin - 20', 'dataMax + 20']} tick={{ fill: '#8a9690', fontSize: 11 }} axisLine={false} tickLine={false} /><Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e8eee9', boxShadow: '0 8px 24px #1e3a2b14' }} formatter={(value) => [`${Number(value).toFixed(1)} mg/dL`, 'Daily average']} /><Line type="monotone" dataKey="average" stroke="#448c70" strokeWidth={2.7} dot={{ r: 3.5, fill: '#448c70', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} connectNulls /></LineChart></ResponsiveContainer></div>}</div></section>
        <footer className="app-footer"><span>Made for the everyday, by Sweety.</span><span>Personal tracking · Not medical advice</span></footer>
      </div>
    </main>
    {modal && <ReadingModal initial={modal} onClose={() => setModal(null)} onSave={saveReading} saving={saving} error={actionError} />}
  </div>;
}

export default function App() {
  const [session, setSession] = useState(() => {
    try { return JSON.parse(localStorage.getItem('sweety-session') || 'null'); }
    catch { return null; }
  });
  const logout = useCallback(() => { localStorage.removeItem('sweety-session'); setSession(null); }, []);
  useEffect(() => {
    if (!session?.token) return;
    api('/auth/me', { token: session.token }).then(({ user }) => setSession(current => ({ ...current, user }))).catch(() => logout());
  }, [session?.token, logout]);
  const authenticate = useCallback((result) => {
    localStorage.setItem('sweety-session', JSON.stringify(result));
    setSession(result);
  }, []);
  if (!session?.token || !session?.user) return <AuthScreen onAuthenticated={authenticate} />;
  return <Dashboard token={session.token} user={session.user} onLogout={logout} />;
}
