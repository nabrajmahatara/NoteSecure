import { useEffect, useState } from 'react';
import { FolderLock, Moon, Radio, ShieldCheck, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';

function LogoMark() {
  return <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true"><rect x=".75" y=".75" width="30.5" height="30.5" rx="8.25"/><path d="M10 21V11l12 10V11"/><path className="brand-spark" d="M20.8 8.8 23 11l-2.2 2.2M23 11h-5.4"/></svg>;
}

export function Layout({ children }) {
  const [theme,setTheme]=useState(()=>localStorage.getItem('notesecure:theme')||'light');
  useEffect(()=>{document.documentElement.dataset.theme=theme;localStorage.setItem('notesecure:theme',theme);},[theme]);
  const dark=theme==='dark';
  return <><header><Link className="brand" to="/"><LogoMark/><span className="brand-name"><span>Note</span>Secure</span></Link><nav><Link className="nav-link" to="/clip" title="Private Rooms"><FolderLock size={15}/><span>Rooms</span></Link><Link className="nav-link" to="/savr" title="SSAVR Mode"><Radio size={15}/><span>SSAVR</span></Link><Link className="nav-link" to="/privacy" title="Privacy"><ShieldCheck size={15}/><span>Privacy</span></Link><button className="theme-toggle" type="button" onClick={()=>setTheme(dark?'light':'dark')} aria-label={`Switch to ${dark?'light':'dark'} mode`} title={`Switch to ${dark?'light':'dark'} mode`}>{dark?<Sun size={17}/>:<Moon size={17}/>}</button></nav></header><main>{children}</main><footer>NoteSecure · Share thoughtfully. Links are only as private as the people you send them to.</footer></>;
}
