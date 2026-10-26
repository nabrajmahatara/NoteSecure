import { useEffect, useState } from 'react';
import { Download, FolderLock, Link2, Moon, Radio, ShieldCheck, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';

function LogoMark() {
  return <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true"><rect x=".75" y=".75" width="30.5" height="30.5" rx="8.25"/><path d="M10 21V11l12 10V11"/><path className="brand-spark" d="M20.8 8.8 23 11l-2.2 2.2M23 11h-5.4"/></svg>;
}

export function Layout({ children }) {
  const [theme,setTheme]=useState(()=>localStorage.getItem('notesecure:theme')||'light'); const [installPrompt,setInstallPrompt]=useState(null); const dark=theme==='dark';
  useEffect(()=>{document.documentElement.dataset.theme=theme;localStorage.setItem('notesecure:theme',theme);},[theme]);
  useEffect(()=>{const capture=event=>{event.preventDefault();setInstallPrompt(event);};window.addEventListener('beforeinstallprompt',capture);return()=>window.removeEventListener('beforeinstallprompt',capture);},[]);
  const install=async()=>{if(installPrompt){installPrompt.prompt();await installPrompt.userChoice;setInstallPrompt(null);return;}if(/iphone|ipad|ipod/i.test(navigator.userAgent)){window.alert('In Safari, tap Share and choose “Add to Home Screen” to install NoteSecure.');return;}window.alert('To install NoteSecure, open your browser menu and choose “Install app” or “Add to Home screen”.');};
  return <><header><Link className="brand" to="/"><LogoMark/><span className="brand-name"><span>Note</span>Secure</span></Link><nav><Link className="nav-link" to="/" title="Create a private link"><Link2 size={15}/><span>Create link</span></Link><Link className="nav-link" to="/clip" title="Private Rooms"><FolderLock size={15}/><span>Rooms</span></Link><Link className="nav-link" to="/savr" title="SSAVR Mode"><Radio size={15}/><span>SSAVR</span></Link><Link className="nav-link" to="/privacy" title="Privacy"><ShieldCheck size={15}/><span>Privacy</span></Link><button className="install-app" type="button" onClick={install}><Download size={15}/><span>Install</span></button><button className="theme-toggle" type="button" onClick={()=>setTheme(dark?'light':'dark')} aria-label={`Switch to ${dark?'light':'dark'} mode`} title={`Switch to ${dark?'light':'dark'} mode`}>{dark?<Sun size={17}/>:<Moon size={17}/>}</button></nav></header><main>{children}</main><footer>NoteSecure · Share thoughtfully. Links are only as private as the people you send them to.</footer></>;
}
