import { useEffect, useMemo, useState } from 'react';
import {
  adminAnalytics, adminAnnouncements, adminLogin, adminRoom, adminRooms, adminSiteShutdown,
  adminSummary, adminSupport, adminSupportSend, deleteAdminRoom, deleteAdminSupportThread,
  deleteAllAdminRooms, deleteAdminNote, moderate, recoverRoom, updateAnnouncements,
  setSiteShutdown, setSsavrPaused
} from '../services/adminService.js';
import { connectSupportUpdates } from '../services/supportRealtime.js';

const nav = [['overview', 'Overview'], ['rooms', 'Rooms'], ['chat', 'Messages'], ['links', 'Links'], ['reports', 'Reports'], ['recovery', 'Recovery'], ['maintenance', 'Maintenance'], ['settings', 'Settings']];
const defaultShutdown = { active: false, emoji: '🛠️', message: 'We are making improvements. Please check back soon.' };

function Heading({ eyebrow, title, children }) {
  return <div className="ops-title"><div><p className="ops-kicker">{eyebrow}</p><h1>{title}</h1><p>{children}</p></div></div>;
}

function Login({ onLogin }) {
  const [identity, setIdentity] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const submit = async event => {
    event.preventDefault();
    try {
      const result = await adminLogin({ identity, password });
      sessionStorage.setItem('admin:token', result.token);
      onLogin(result.token);
    } catch (cause) { setError(cause.message); }
  };
  return <main className="ops-login"><section><p className="ops-kicker">NOTESECURE / CONTROL ROOM</p><h1>Administrator access</h1><p>Manage availability, Rooms, moderation, and visitor questions.</p><form onSubmit={submit}><label>Email or username<input value={identity} onChange={event => setIdentity(event.target.value)} required /></label><label>Password<input type="password" value={password} onChange={event => setPassword(event.target.value)} required /></label><button className="primary">Sign in securely</button>{error && <p className="error">{error}</p>}</form></section></main>;
}

function Overview({ data, summary }) {
  const active = data?.active || { notes: 0, rooms: 0, ssavr: 0 };
  const total = data?.totals || { links: 0, activeVisitors: 0 };
  const metrics = [['Active notes', active.notes, 'pink'], ['Active rooms', active.rooms, 'green'], ['SSAVR spaces', active.ssavr, 'blue'], ['Total links', total.links, 'yellow'], ['Active visitors', total.activeVisitors, 'purple']];
  return <><Heading eyebrow="LIVE OVERVIEW" title="Service health">Operational status, activity, and moderation at a glance.</Heading><div className="ops-metrics">{metrics.map(([label, value, tone]) => <section className={`ops-metric ${tone}`} key={label}><small>{label}</small><strong>{value}</strong><span>Current total</span></section>)}</div><div className="ops-top-grid"><section className="ops-card"><h2>System status</h2><p>API: <b>{summary ? 'Responding' : 'Loading…'}</b></p><p>Database: <b>{data ? 'Responding' : 'Loading…'}</b></p><p>SSAVR: <b>{summary?.ssavrPaused ? 'Paused' : 'Active'}</b></p></section><section className="ops-card"><h2>Moderation queue</h2><strong className="ops-queue-number">{summary?.reports?.length || 0}</strong><p>Reports waiting for review.</p></section></div></>;
}

function Rooms({ token }) {
  const [rooms, setRooms] = useState([]);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');
  const [confirmRoom, setConfirmRoom] = useState('');
  const [confirmAll, setConfirmAll] = useState(false);
  const load = async () => { try { setRooms((await adminRooms(token)).rooms); } catch (cause) { setError(cause.message); } };
  useEffect(() => { load(); }, [token]);
  const open = async code => { try { setSelected((await adminRoom(token, code)).room); } catch (cause) { setError(cause.message); } };
  const removeOne = async code => { try { await deleteAdminRoom(token, code); setRooms(current => current.filter(room => room.code !== code)); if (selected?.code === code) setSelected(null); setConfirmRoom(''); } catch (cause) { setError(cause.message); } };
  const removeAll = async () => { try { await deleteAllAdminRooms(token); setRooms([]); setSelected(null); setConfirmAll(false); } catch (cause) { setError(cause.message); } };
  return <><div className="ops-title rooms-heading"><div><p className="ops-kicker">ADMIN ROOM ACCESS</p><h1>Active Rooms</h1><p>Open an active Room without its Room password.</p></div><div className="rooms-danger-action">{confirmAll ? <><button className="danger" onClick={removeAll}>Confirm delete all</button><button onClick={() => setConfirmAll(false)}>Cancel</button></> : <button className="danger" disabled={!rooms.length} onClick={() => setConfirmAll(true)}>Delete all Rooms</button>}</div></div><section className="ops-card ops-table"><div className="ops-table-head ops-room-head"><span>Room</span><span>Updated</span><span>Reports</span><span>Actions</span></div>{rooms.map(room => <div className="ops-table-row ops-room-row" key={room.code}><b>{room.code}</b><span>{new Date(room.updatedAt).toLocaleString()}</span><span>{room.reportCount}</span><span className="room-row-actions"><button className="ops-quiet" onClick={() => open(room.code)}>Open</button>{confirmRoom === room.code ? <><button className="danger" onClick={() => removeOne(room.code)}>Confirm delete</button><button onClick={() => setConfirmRoom('')}>Cancel</button></> : <button className="danger quiet-danger" onClick={() => setConfirmRoom(room.code)}>Delete</button>}</span></div>)}{!rooms.length && <p className="ops-empty">No active Rooms.</p>}</section>{selected && <section className="ops-card room-inspector"><div className="ops-card-title"><div><h2>Room: {selected.code}</h2><span>{selected.participants.length} participants · {selected.files.length} files</span></div><button onClick={() => setSelected(null)}>Close</button></div><pre>{selected.content || 'No shared text yet.'}</pre><div className="inspector-columns"><div><h3>Participants</h3>{selected.participants.map(item => <p key={`${item.name}-${item.createdAt}`}>{item.name}</p>)}</div><div><h3>Files</h3>{selected.files.length ? selected.files.map(item => <p key={item.id}>{item.name}</p>) : <p>No files shared.</p>}</div></div></section>}{error && <p className="error">{error}</p>}</>;
}

function Chat({ token }) {
  const [threads, setThreads] = useState([]);
  const [selected, setSelected] = useState(null);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const load = async () => { try { const result = await adminSupport(token); setThreads(result.threads); setSelected(current => current && result.threads.find(item => item.id === current.id) || result.threads[0] || null); } catch (cause) { setError(cause.message); } };
  useEffect(() => { load(); const disconnect = connectSupportUpdates(load); const fallback = window.setInterval(load, 60000); return () => { disconnect(); window.clearInterval(fallback); }; }, [token]);
  const submit = async event => { event.preventDefault(); if (!draft.trim() || !selected) return; try { await adminSupportSend(token, { threadId: selected.id, message: draft.trim() }); setDraft(''); load(); } catch (cause) { setError(cause.message); } };
  const removeThread = async () => { if (!selected) return; try { await deleteAdminSupportThread(token, selected.id); setThreads(current => current.filter(thread => thread.id !== selected.id)); setSelected(null); setConfirmDelete(false); } catch (cause) { setError(cause.message); } };
  return <><Heading eyebrow="VISITOR QUESTIONS" title="Messages">Reply to questions from people using NoteSecure.</Heading><section className="admin-chat"><aside>{threads.length ? threads.map(thread => <button className={selected?.id === thread.id ? 'selected' : ''} onClick={() => { setSelected(thread); setConfirmDelete(false); }} key={thread.id}><b>{thread.name}</b><span>{thread.messages.at(-1)?.message}</span></button>) : <p>No visitor questions yet.</p>}</aside><div>{selected ? <><header><div><b>{selected.name}</b><span>Anonymous visitor chat</span></div>{confirmDelete ? <span className="chat-delete-controls"><button className="danger" onClick={removeThread}>Confirm delete</button><button onClick={() => setConfirmDelete(false)}>Cancel</button></span> : <button className="danger quiet-danger" onClick={() => setConfirmDelete(true)}>Delete chat</button>}</header><div className="admin-chat-messages">{selected.messages.map(item => <div className={item.fromAdmin ? 'admin-message' : 'visitor-message'} key={item.id}><span>{item.fromAdmin ? 'You' : 'Visitor'}</span><p>{item.message}</p></div>)}</div><form onSubmit={submit}><textarea value={draft} onChange={event => setDraft(event.target.value)} placeholder="Write a reply…" /><button className="primary">Send reply</button></form></> : <p className="ops-empty">Select a conversation.</p>}</div></section>{error && <p className="error">{error}</p>}</>;
}

function LinksLegacy({ items, search }) {
  const rows = useMemo(() => items.filter(item => `${item.url} ${item.title || ''}`.toLowerCase().includes(search.toLowerCase())), [items, search]);
  return <><Heading eyebrow="METADATA" title="Links">URLs, views, and moderation status — never note content.</Heading><section className="ops-card ops-table"><div className="ops-table-head"><span>Link</span><span>Views</span><span>Reports</span><span>Status</span></div>{rows.map(item => <div className="ops-table-row" key={item.slug}><b>{item.url}</b><span>{item.views}</span><span>{item.reports}</span><em>{item.frozen ? 'Frozen' : 'Active'}</em></div>)}{!rows.length && <p className="ops-empty">No matching links.</p>}</section></>;
}

const blankBanner = () => ({ emoji: '✨', title: '', message: '', kind: 'celebration', placement: 'corner', endsAt: '', imageUrl: '', backgroundColor: '#172235', textColor: '#f8fafc', accentColor: '#f59e0b', linkLabel: '', href: '', enabled: true });
function Links({ items, search }) {
  const token = sessionStorage.getItem('admin:token') || '';
  const rows = useMemo(() => items.filter(item => `${item.url} ${item.title || ''}`.toLowerCase().includes(search.toLowerCase())), [items, search]);
  const [error, setError] = useState('');
  const remove = async item => {
    if (!window.confirm(`Permanently delete ${item.url}? This cannot be undone.`)) return;
    try { await deleteAdminNote(token, item.slug); window.location.reload(); } catch (cause) { setError(cause.message); }
  };
  return <><Heading eyebrow="METADATA" title="Links">URLs, views, and moderation status — never note content.</Heading><section className="ops-card ops-table"><div className="ops-table-head"><span>Link</span><span>Views</span><span>Reports</span><span>Status</span><span>Action</span></div>{rows.map(item => <div className="ops-table-row" key={item.slug}><b>{item.url}</b><span>{item.views}</span><span>{item.reports}</span><em>{item.frozen ? 'Frozen' : 'Active'}</em><button className="danger quiet-danger" onClick={() => remove(item)}>Delete</button></div>)}{!rows.length && <p className="ops-empty">No matching links.</p>}</section>{error && <p className="error">{error}</p>}</>;
}

function Announcements({ token }) {
  const [slides, setSlides] = useState([]);
  const [form, setForm] = useState(blankBanner);
  const [editing, setEditing] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const load = async () => { try { setSlides((await adminAnnouncements(token)).slides || []); } catch (cause) { setError(cause.message); } };
  useEffect(() => { load(); }, [token]);
  const save = async next => { try { const result = await updateAnnouncements(token, next); setSlides(result.slides); setNotice('Banner changes are live.'); setError(''); } catch (cause) { setError(cause.message); } };
  const submit = async event => { event.preventDefault(); if (slides.length >= 6 && !editing) return setError('You can publish up to 6 banners.'); const item = { ...form, id: editing || crypto.randomUUID() }; const next = editing ? slides.map(slide => slide.id === editing ? item : slide) : [...slides, item]; await save(next); setForm(blankBanner()); setEditing(''); };
  const edit = slide => { setEditing(slide.id); setForm(slide); setNotice(''); };
  const remove = async id => save(slides.filter(slide => slide.id !== id));
  const toggle = async slide => save(slides.map(item => item.id === slide.id ? { ...item, enabled: !item.enabled } : item));
  return <><Heading eyebrow="SITE BANNERS" title="Celebrations & announcements">Create up to six animated corner campaigns with emojis, optional HTTPS image artwork, custom ads, and your own colors.</Heading><div className="announcement-admin"><section className="ops-card announcement-form"><h2>{editing ? 'Edit campaign' : 'New campaign'}</h2><form onSubmit={submit}><div className="banner-form-top"><label>Emoji<input value={form.emoji} maxLength="12" onChange={event => setForm({ ...form, emoji: event.target.value })} required /></label><label>Type<select value={form.kind} onChange={event => setForm({ ...form, kind: event.target.value })}><option value="celebration">Celebration</option><option value="seasonal">Seasonal</option><option value="notice">Notice</option><option value="ad">Custom ad</option></select></label></div><label>Title<input value={form.title} maxLength="90" onChange={event => setForm({ ...form, title: event.target.value })} placeholder="Happy Dashain" required /></label><label>Message<textarea value={form.message} maxLength="240" onChange={event => setForm({ ...form, message: event.target.value })} placeholder="Share something thoughtful with the people you care about." required /></label><label>HTTPS image URL <span className="muted">optional, replaces the emoji</span><input value={form.imageUrl} maxLength="1000" onChange={event => setForm({ ...form, imageUrl: event.target.value })} placeholder="https://images.example.com/festival.jpg" /></label><div className="campaign-color-fields"><label>Background<input type="color" value={form.backgroundColor} onChange={event => setForm({ ...form, backgroundColor: event.target.value })} /></label><label>Text<input type="color" value={form.textColor} onChange={event => setForm({ ...form, textColor: event.target.value })} /></label><label>Accent<input type="color" value={form.accentColor} onChange={event => setForm({ ...form, accentColor: event.target.value })} /></label></div><div className="banner-form-top"><label>Link label <span className="muted">optional</span><input value={form.linkLabel} maxLength="40" onChange={event => setForm({ ...form, linkLabel: event.target.value })} placeholder="Learn more" /></label><label>HTTPS or / link <span className="muted">optional</span><input value={form.href} maxLength="500" onChange={event => setForm({ ...form, href: event.target.value })} placeholder="https://example.com" /></label></div><label className="check"><input type="checkbox" checked={form.enabled} onChange={event => setForm({ ...form, enabled: event.target.checked })} /><span><b>Publish this campaign</b><small>Visitors will see the animated corner card across the site.</small></span></label><div className="announcement-form-actions"><button className="primary">{editing ? 'Save campaign' : 'Add campaign'}</button>{editing && <button type="button" onClick={() => { setEditing(''); setForm(blankBanner()); }}>Cancel</button>}</div>{notice && <p className="success">{notice}</p>}{error && <p className="error">{error}</p>}</form></section><section className="ops-card announcement-list"><div className="ops-card-title"><div><h2>Campaign queue</h2><span>{slides.length}/6 configured</span></div></div>{slides.length ? slides.map(slide => <article className={`announcement-row ${slide.enabled ? '' : 'disabled'}`} key={slide.id}><span className="announcement-row-emoji" style={{ background: slide.accentColor || '#f59e0b', color: slide.textColor || '#f8fafc' }}>{slide.imageUrl ? '🖼️' : slide.emoji}</span><div><small>{slide.kind === 'ad' ? 'CUSTOM AD' : slide.kind.toUpperCase()}</small><b>{slide.title}</b><p>{slide.message}</p></div><div className="announcement-row-actions"><button onClick={() => toggle(slide)}>{slide.enabled ? 'Hide' : 'Show'}</button><button onClick={() => edit(slide)}>Edit</button><button className="danger quiet-danger" onClick={() => remove(slide.id)}>Delete</button></div></article>) : <p className="ops-empty">No campaigns yet. Add a celebration, seasonal message, or custom ad.</p>}</section></div></>;
}

function Reports({ token, reports, reload }) {
  const change = async (item, frozen) => { await moderate(token, { type: item.resourceType, key: item.resourceKey, frozen }); reload(); };
  return <><Heading eyebrow="MODERATION" title="Reports">Review report counts and freeze or restore a resource.</Heading><section className="ops-card ops-table">{reports?.length ? reports.map(item => <div className="ops-table-row" key={item.id}><b>{item.resourceType} / {item.resourceKey}</b><span>{item.count} reports</span><button onClick={() => change(item, true)}>Freeze</button><button onClick={() => change(item, false)}>Unfreeze</button></div>) : <p className="ops-empty">No reports.</p>}</section></>;
}

function Recovery({ token, rooms, reload }) {
  const [code, setCode] = useState('');
  const action = async (type, value) => { if (!window.confirm(type === 'destroy' ? 'Permanently destroy this Room?' : 'Continue?')) return; await recoverRoom(token, { code: value, action: type }); reload(); };
  return <><Heading eyebrow="2-DAY RECOVERY BIN" title="Room recovery">User-deleted Rooms stay recoverable for two days, then their records and files are automatically removed.</Heading><section className="ops-card ops-archive"><form onSubmit={event => { event.preventDefault(); action('archive', code); setCode(''); }}><input value={code} onChange={event => setCode(event.target.value)} placeholder="Room name" required /><button>Archive for 2 days</button><button value="destroy" onClick={event => { event.preventDefault(); action('destroy', code); setCode(''); }}>Destroy now</button></form></section><section className="ops-card ops-table">{rooms?.length ? rooms.map(room => <div className="ops-table-row" key={room.code}><b>{room.code}</b><span>Recover by {new Date(room.recoveryExpiresAt).toLocaleString()}</span><button onClick={() => action('restore', room.code)}>Restore</button><button onClick={() => action('destroy', room.code)}>Destroy</button></div>) : <p className="ops-empty">Recovery bin is empty.</p>}</section></>;
}

function Maintenance({ token, paused, reload }) {
  const [shutdown, setShutdown] = useState(defaultShutdown);
  const [notice, setNotice] = useState('');
  useEffect(() => { adminSiteShutdown(token).then(setShutdown).catch(() => {}); }, [token]);
  const saveShutdown = async event => { event.preventDefault(); await setSiteShutdown(token, shutdown); setNotice(shutdown.active ? 'Shutdown enabled.' : 'Website is available.'); };
  return <><Heading eyebrow="SERVICE CONTROLS" title="Controls">Pause SSAVR or close the public website temporarily.</Heading><section className="ops-card ops-control"><div><h2>SSAVR network sharing</h2><p>{paused ? 'SSAVR is paused.' : 'SSAVR is active.'}</p></div><button onClick={async () => { await setSsavrPaused(token, !paused); reload(); }}>{paused ? 'Resume SSAVR' : 'Pause SSAVR'}</button></section><section className="ops-card shutdown-control"><h2>Website shutdown banner</h2><p>Visitors see your custom message. Public API features pause while this is enabled; admin access stays available.</p><form onSubmit={saveShutdown}><label className="check"><input type="checkbox" checked={shutdown.active} onChange={event => setShutdown({ ...shutdown, active: event.target.checked })} /><span><b>Enable temporary shutdown</b></span></label><label>Emoji<input value={shutdown.emoji} onChange={event => setShutdown({ ...shutdown, emoji: event.target.value })} /></label><label>Message<textarea value={shutdown.message} onChange={event => setShutdown({ ...shutdown, message: event.target.value })} /></label><button className="primary">Save shutdown settings</button>{notice && <p className="success">{notice}</p>}</form></section></>;
}

function Settings({ signOut }) {
  return <><Heading eyebrow="ADMIN SETTINGS" title="Security & access">This area contains only administrator account controls. Deployment credentials remain environment-only and cannot be changed from the browser.</Heading><section className="ops-card admin-settings"><div><h2>Administrator session</h2><p>Your current administrator session is stored only in this browser and expires automatically. Sign out on shared devices.</p></div><button className="danger" onClick={signOut}>Sign out of this device</button></section><section className="ops-card admin-settings"><div><h2>Data safeguards</h2><p>Recovery archives are available for two days. Permanent deletion removes Room records and uploaded file storage and cannot be undone.</p></div></section></>;
}

export default function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem('admin:token') || '');
  const [tab, setTab] = useState('overview');
  const [summary, setSummary] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const load = async () => { if (!token) return; setLoading(true); try { const [nextSummary, nextAnalytics] = await Promise.all([adminSummary(token), adminAnalytics(token)]); setSummary(nextSummary); setAnalytics(nextAnalytics); setError(''); } catch (cause) { setError(cause.message); } finally { setLoading(false); } };
  useEffect(() => { load(); }, [token]);
  if (!token) return <Login onLogin={setToken} />;
  const signOut = () => { sessionStorage.removeItem('admin:token'); setToken(''); };
  return <section className="ops"><aside className="ops-sidebar"><div className="ops-brand"><span className="ops-mark">N</span><span>NoteSecure</span></div><p className="ops-side-label">WORKSPACE</p><nav>{nav.map(([id, label]) => <button key={id} className={tab === id ? 'selected' : ''} onClick={() => setTab(id)}>{label}</button>)}</nav><div className="ops-side-spacer" /><button className="ops-signout" onClick={signOut}>Sign out</button></aside><div className="ops-body"><header className="ops-header"><div><p className="ops-kicker">ADMINISTRATION</p><strong>Control room</strong></div><div className="ops-tools"><label className="ops-search"><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search links" /></label><button onClick={load} disabled={loading}>{loading ? 'Updating…' : 'Refresh'}</button></div></header><main>{tab === 'overview' && <Overview data={analytics} summary={summary} />}{tab === 'rooms' && <Rooms token={token} />}{tab === 'chat' && <Chat token={token} />}{tab === 'announcements' && <Announcements token={token} />}{tab === 'links' && <Links items={analytics?.links || []} search={search} />}{tab === 'reports' && <Reports token={token} reports={summary?.reports} reload={load} />}{tab === 'recovery' && <Recovery token={token} rooms={summary?.recoveryRooms} reload={load} />}{tab === 'maintenance' && <Maintenance token={token} paused={summary?.ssavrPaused} reload={load} />}{tab === 'settings' && <Settings signOut={signOut} />}{error && <p className="error">{error}</p>}</main></div></section>;
}
