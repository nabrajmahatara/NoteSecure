import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Copy, Eye, Heart, Lock } from 'lucide-react';
import { getNote, likeNote, unlockNote } from '../services/noteService.js';
import LinkifiedText from '../components/LinkifiedText.jsx';
import BurnTimer from '../components/BurnTimer.jsx';
import ReportDialog from '../components/ReportDialog.jsx';

export default function NoteViewer() {
  const { slug } = useParams();
  const [note, setNote] = useState(); const [error, setError] = useState(''); const [password, setPassword] = useState('');
  const [liked, setLiked] = useState(false); const [liking, setLiking] = useState(false); const [burst, setBurst] = useState(false);
  useEffect(() => { getNote(slug).then(result => setNote(result.note)).catch(requestError => setError(requestError.message)); }, [slug]);
  useEffect(() => { try { setLiked(localStorage.getItem(`liked:${slug}`) === 'true'); } catch {} }, [slug]);
  async function addLike() { if (liked || liking) return; setLiking(true); try { const result = await likeNote(slug); setNote(current => ({ ...current, likes: result.likes })); setLiked(true); setBurst(true); try { localStorage.setItem(`liked:${slug}`, 'true'); } catch {} window.setTimeout(() => setBurst(false), 520); } catch (requestError) { setError(requestError.message); } finally { setLiking(false); } }
  if (!note && error === 'Password required') return <section className="panel lock"><Lock/><h1>Protected note</h1><p>Enter the password to read this note.</p><form onSubmit={async event => { event.preventDefault(); try { setNote((await unlockNote(slug,password)).note); setError(''); } catch (requestError) { setError(requestError.message); } }}><input autoFocus type="password" value={password} onChange={event=>setPassword(event.target.value)} aria-label="Note password"/><button className="primary">Unlock</button>{error&&<p role="alert" className="error">{error}</p>}</form></section>;
  if (error) return <section className="panel"><h1>Note unavailable</h1><p className="error">{error}</p></section>;
  if (!note) return <p className="loading">Loading note…</p>;
  return <article className="note panel"><div className="row"><div><p className="eyebrow">SECURE NOTE</p>{note.title&&<h1>{note.title}</h1>}</div><button onClick={()=>navigator.clipboard.writeText(note.content)}><Copy size={16}/> Copy text</button></div>{note.linkMode === 'clickable' ? <LinkifiedText text={note.content}/> : <pre>{note.content}</pre>}<div className="note-footer"><button className={`like-button ${liked ? 'liked' : ''} ${burst ? 'like-burst' : ''}`} onClick={addLike} disabled={liked || liking} aria-label={liked ? 'You liked this note' : 'Like this note'}><Heart size={18} fill={liked ? 'currentColor' : 'none'}/><span>{liked ? 'Liked' : 'Like'}</span><strong>{note.likes || 0}</strong></button><span className="note-view-count" title="Views"><Eye size={18}/><b>{note.views || 0}</b><span>Views</span></span>{note.expiresAt&&<BurnTimer expiresAt={note.expiresAt} onExpire={()=>{setNote(undefined);setError('This note has expired.');}}/>}<ReportDialog resourceType="note" resourceKey={slug}/></div></article>;
}
