import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Copy, RefreshCw, Wifi } from 'lucide-react';
import { io } from 'socket.io-client';
import { API, request } from '../services/api.js';

const socketOrigin=API.replace(/\/api\/?$/,'');

export default function SavrMode(){
  const [savr,setSavr]=useState(); const [error,setError]=useState(''); const [saving,setSaving]=useState(false); const pending=useRef(); const socket=useRef();
  const load=()=>request('/savr').then(result=>{setSavr(result.savr);setError('');}).catch(requestError=>setError(requestError.message));
  useEffect(()=>{
    load();
    socket.current=io(socketOrigin,{transports:['websocket','polling']});
    socket.current.on('connect',()=>socket.current.emit('savr:join'));
    socket.current.on('savr:updated',result=>{window.clearTimeout(pending.current);setSaving(false);setSavr(result.savr);});
    socket.current.on('connect_error',()=>{/* REST polling still keeps Savr usable. */});
    const poll=window.setInterval(load,12000);
    return()=>{window.clearTimeout(pending.current);window.clearInterval(poll);socket.current?.disconnect();};
  },[]);
  function change(content){
    setSavr(current=>({...current,content}));setSaving(true);window.clearTimeout(pending.current);
    pending.current=window.setTimeout(()=>request('/savr',{method:'PUT',body:JSON.stringify({content})}).then(result=>{setSavr(result.savr);setSaving(false);setError('');}).catch(requestError=>{setSaving(false);setError(requestError.message);}),450);
  }
  if(!savr)return <p className="loading">Opening Savr… {error&&<span className="error">{error}</span>}</p>;
  return <section className="ssavr-page"><div className="ssavr-top"><div className="ssavr-status"><span>Start typing…</span><i></i><CheckCircle2 size={21}/></div><div className="ssavr-tools"><button onClick={()=>navigator.clipboard.writeText(savr.content)}><Copy size={17}/> Copy</button><button onClick={load}><RefreshCw size={17}/> Refresh</button></div></div><p className="ssavr-network"><Wifi size={16}/> Same Wi‑Fi devices sync instantly. No account, name, or room code required.</p><textarea className="ssavr-textarea" aria-label="SSAVR shared text" value={savr.content} onChange={event=>change(event.target.value)} placeholder="Start typing…" autoFocus /><div className="ssavr-saved"><CheckCircle2 size={17}/>{saving?'Saving to your network…':`Saved ${new Date(savr.updatedAt).toLocaleTimeString()}`}</div>{error&&<p className="error">{error}</p>}</section>;
}
