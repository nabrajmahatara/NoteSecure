import { useEffect, useRef, useState } from 'react';
import { Timer } from 'lucide-react';

const formatRemaining=milliseconds=>{
  const seconds=Math.max(0,Math.floor(milliseconds/1000));
  const days=Math.floor(seconds/86400),hours=Math.floor(seconds%86400/3600),minutes=Math.floor(seconds%3600/60),secs=seconds%60;
  if(days)return `${days}d ${hours}h ${minutes}m`;
  if(hours)return `${hours}h ${minutes}m ${secs}s`;
  return `${minutes}m ${secs}s`;
};

export default function BurnTimer({expiresAt,onExpire}){
  const [remaining,setRemaining]=useState(()=>new Date(expiresAt).getTime()-Date.now());
  const expired=useRef(false);
  useEffect(()=>{expired.current=false;const tick=()=>{const next=new Date(expiresAt).getTime()-Date.now();setRemaining(next);if(next<=0&&!expired.current){expired.current=true;onExpire?.();}};tick();const interval=window.setInterval(tick,1000);return()=>window.clearInterval(interval);},[expiresAt,onExpire]);
  if(remaining<=0)return <small className="note-burn-timer expired" role="status"><Timer size={15}/> Expired</small>;
  return <small className="note-burn-timer" role="status" aria-live="polite"><Timer size={15}/> Expires in {formatRemaining(remaining)}</small>;
}
