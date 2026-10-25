import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Copy, Lock } from 'lucide-react';
import { getNote, unlockNote } from '../services/noteService.js';
import LinkifiedText from '../components/LinkifiedText.jsx';

export default function NoteViewer() {
  const { slug } = useParams();
  const [note, setNote] = useState(); const [error, setError] = useState(''); const [password, setPassword] = useState('');
  useEffect(() => { getNote(slug).then(result => setNote(result.note)).catch(requestError => setError(requestError.message)); }, [slug]);
  if (!note && error === 'Password required') return <section className="panel lock"><Lock/><h1>Protected note</h1><p>Enter the password to read this note.</p><form onSubmit={async event => { event.preventDefault(); try { setNote((await unlockNote(slug,password)).note); setError(''); } catch (requestError) { setError(requestError.message); } }}><input autoFocus type="password" value={password} onChange={event=>setPassword(event.target.value)} aria-label="Note password"/><button className="primary">Unlock</button>{error&&<p role="alert" className="error">{error}</p>}</form></section>;
  if (error) return <section className="panel"><h1>Note unavailable</h1><p className="error">{error}</p></section>;
  if (!note) return <p className="loading">Loading note…</p>;
  return <article className="note panel"><div className="row"><div><p className="eyebrow">SECURE NOTE</p>{note.title&&<h1>{note.title}</h1>}</div><button onClick={()=>navigator.clipboard.writeText(note.content)}><Copy size={16}/> Copy text</button></div>{note.linkMode === 'clickable' ? <LinkifiedText text={note.content}/> : <pre>{note.content}</pre>}{note.expiresAt&&<small>Expires {new Date(note.expiresAt).toLocaleString()}</small>}</article>;
}
