import { useEffect, useState } from 'react';
import { Copy, ExternalLink, Eye, EyeOff, Link2, Trash2 } from 'lucide-react';
import { createNote } from '../services/noteService.js';
import { warmApi } from '../services/api.js';

const initialForm = { title: '', content: '', linkMode: 'plain', expiry: 'keep', deleteAfterRead: false, custom: false, customSlug: '', protect: false, password: '', confirm: '' };

export default function Home() {
  const [form, setForm] = useState(initialForm);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState(null);
  const [show, setShow] = useState(false);
  useEffect(() => { warmApi(); }, []);
  const set = (key, value) => setForm(current => ({ ...current, [key]: value }));
  const submit = async event => {
    event.preventDefault();
    setErr('');
    if (!form.content.trim()) return setErr('Write something before generating a link.');
    if (form.protect && (form.password.length < 4 || form.password !== form.confirm)) return setErr('Passwords must match and be at least 4 characters.');
    setBusy(true);
    try {
      const payload = {
        title: form.title,
        content: form.content,
        linkMode: form.linkMode,
        expiry: form.expiry,
        deleteAfterRead: form.deleteAfterRead
      };
      if (form.custom && form.customSlug.trim()) payload.customSlug = form.customSlug.trim();
      if (form.protect) payload.password = form.password;
      setCreated(await createNote(payload));
    } catch (error) {
      setErr(error.message || 'Unable to create the link.');
    } finally {
      setBusy(false);
    }
  };
  const clear = () => {
    if (!form.content || window.confirm('Clear this unsaved note?')) {
      setForm(initialForm);
      setCreated(null);
    }
  };

  return <section className="hero">
    <div className="hero-copy">
      <p className="eyebrow">A SMALL SPACE TO SHARE</p>
      <h1>Your thoughts.<br /><em>One simple link.</em></h1>
      <p className="lede">Write a note, choose who can open it, and share it in seconds. No account needed.</p>
      <div className="trust"><span>Optional expiry</span><span>Password protection</span><span>No account needed</span></div>
    </div>
    <form onSubmit={submit} className="editor">
      <div className="editor-head"><div><p className="eyebrow">NEW NOTE</p><h2>Create a note</h2></div><span className="status-dot">Your draft</span></div>
      <label>Title <span className="muted">optional</span><input maxLength="100" value={form.title} onChange={event => set('title', event.target.value)} placeholder="e.g. Notes for our next meeting" /></label>
      <label>Your message<textarea aria-label="Your note" maxLength="50000" value={form.content} onChange={event => set('content', event.target.value)} placeholder="Type or paste your note here…" /></label>
      <small className="counter">{form.content.length.toLocaleString()} / 50,000 characters</small>
      <div className="settings">
        <label>Link behavior<select value={form.linkMode} onChange={event => set('linkMode', event.target.value)}><option value="plain">Plain text — links are not clickable</option><option value="clickable">Clickable links — show links in blue</option></select></label>
        <label>Link expires<select value={form.expiry} onChange={event => set('expiry', event.target.value)}><option value="keep">Never</option><option value="1h">In 1 hour</option><option value="24h">In 24 hours</option><option value="7d">In 7 days</option><option value="1m">In 1 month</option></select></label>
        <div className="option-list">
          <label className="check"><input type="checkbox" checked={form.deleteAfterRead} onChange={event => set('deleteAfterRead', event.target.checked)} /><span><b>One-time read</b><small>Delete after the first successful view</small></span></label>
          <label className="check"><input type="checkbox" checked={form.custom} onChange={event => set('custom', event.target.checked)} /><span><b>Custom link</b><small>Choose a memorable address</small></span></label>
          {form.custom && <label>Custom URL<input pattern="[a-z0-9-]{3,60}" value={form.customSlug} onChange={event => set('customSlug', event.target.value)} placeholder="my-note" /></label>}
          <label className="check"><input type="checkbox" checked={form.protect} onChange={event => set('protect', event.target.checked)} /><span><b>Password protection</b><small>Add a password to open this note</small></span></label>
        </div>
        {form.protect && <div className="password-grid"><label>Password <span className="muted">4+ characters</span><div className="password"><input type={show ? 'text' : 'password'} value={form.password} onChange={event => set('password', event.target.value)} /><button type="button" onClick={() => setShow(!show)} aria-label="Show or hide password">{show ? <EyeOff /> : <Eye />}</button></div></label><label>Confirm password<input type={show ? 'text' : 'password'} value={form.confirm} onChange={event => set('confirm', event.target.value)} /></label></div>}
      </div>
      {err && <p role="alert" className="error">{err}</p>}
      {created && <section className="created-link"><p className="eyebrow">LINK CREATED</p><strong>Your private share link is ready.</strong><a href={created.url}>{created.url}</a><div><button type="button" onClick={() => navigator.clipboard.writeText(created.url)}><Copy size={15} /> Copy link</button><a className="button" href={created.url}><ExternalLink size={15} /> Open link</a></div></section>}
      <div className="editor-actions"><button className="primary" disabled={busy}>{busy ? 'Creating secure link…' : 'Create secure link'} <Link2 size={18} /></button><button type="button" className="clear" onClick={clear}><Trash2 size={16} /> Clear</button></div>
    </form>
  </section>;
}
