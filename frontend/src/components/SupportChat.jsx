import { useEffect, useRef, useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import { getSupportMessages, sendSupportMessage } from '../services/supportService.js';
import { connectSupportUpdates } from '../services/supportRealtime.js';

const prompts = [
  'I have feedback',
  'I am having an issue',
  'How do Rooms work?',
  'I need help with SSAVR'
];

export default function SupportChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [name, setName] = useState(() => localStorage.getItem('notesecure:chat-name') || '');
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const messageBox = useRef(null);
  const load = async () => {
    try { const result = await getSupportMessages(); setMessages(result.messages); setError(''); }
    catch (cause) { setError(cause.message); }
  };
  useEffect(() => {
    if (!open) return undefined;
    load();
    const disconnect = connectSupportUpdates(load);
    const fallback = window.setInterval(load, 60000);
    return () => { disconnect(); window.clearInterval(fallback); };
  }, [open]);
  useEffect(() => { if (open) messageBox.current?.scrollTo({ top: messageBox.current.scrollHeight, behavior: 'smooth' }); }, [messages, open]);
  const send = async event => {
    event.preventDefault();
    if (!draft.trim() || busy) return;
    setBusy(true);
    try {
      localStorage.setItem('notesecure:chat-name', name.trim());
      const result = await sendSupportMessage({ name: name.trim() || 'Visitor', message: draft.trim() });
      setMessages(current => current.some(item => item.id === result.message.id) ? current : [...current, result.message]);
      setDraft('');
      setError('');
    } catch (cause) { setError(cause.message); }
    finally { setBusy(false); }
  };
  const choosePrompt = prompt => { setDraft(prompt); requestAnimationFrame(() => document.getElementById('support-draft')?.focus()); };
  return <div className="support-chat">
    <button className="support-toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Close support chat' : 'Ask a question'}>{open ? <X size={21} /> : <MessageCircle size={21} />}<span>Ask a question</span></button>
    {open && <section className="support-panel" aria-label="Ask NoteSecure support">
      <header><div><strong>Ask NoteSecure</strong><small>Send feedback, report an issue, or ask for help.</small></div><button onClick={() => setOpen(false)} aria-label="Close chat"><X size={18} /></button></header>
      {!messages.length && <div className="support-prompts"><b>What can we help with?</b><div>{prompts.map(prompt => <button type="button" key={prompt} onClick={() => choosePrompt(prompt)}>{prompt}</button>)}</div></div>}
      <div className="support-messages" ref={messageBox}>{messages.length ? messages.map(item => <div className={item.fromAdmin ? 'from-admin' : 'from-visitor'} key={item.id}><span>{item.fromAdmin ? 'NoteSecure' : 'You'}</span><p>{item.message}</p></div>) : <p className="support-empty">Choose a topic above, then tell us what you need.</p>}</div>
      {error && <p className="error">{error}</p>}
      <form onSubmit={send}><input value={name} onChange={event => setName(event.target.value)} placeholder="Your name (optional)" maxLength="40" /><div><textarea id="support-draft" value={draft} onChange={event => setDraft(event.target.value)} placeholder="Write your question…" maxLength="1200" /><button className="primary" disabled={busy || !draft.trim()} aria-label="Send message"><Send size={17} /></button></div></form>
    </section>}
  </div>;
}
