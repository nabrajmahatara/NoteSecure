import { useEffect, useRef, useState } from 'react';
import { Download, FolderLock, Link2, Menu, Moon, Radio, ShieldCheck, Sun, X } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { getSiteStatus } from '../services/api.js';
import SupportChat from './SupportChat.jsx';

function LogoMark() {
  return <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true"><rect x=".75" y=".75" width="30.5" height="30.5" rx="8.25"/><path d="M10 21V11l12 10V11"/><path className="brand-spark" d="M20.8 8.8 23 11l-2.2 2.2M23 11h-5.4"/></svg>;
}

export function Layout({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('notesecure:theme') || 'light');
  const [menuOpen, setMenuOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [siteStatus,setSiteStatus]=useState(null);
  const dialog = useRef(null);
  const location = useLocation();
  const dark = theme === 'dark';
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('notesecure:theme', theme); }, [theme]);
  useEffect(() => { setMenuOpen(false); }, [location.pathname]);
  useEffect(()=>{getSiteStatus().then(setSiteStatus).catch(()=>{});const interval=window.setInterval(()=>getSiteStatus().then(setSiteStatus).catch(()=>{}),30000);return()=>window.clearInterval(interval)},[]);
  useEffect(() => {
    const capture = event => { event.preventDefault(); setInstallPrompt(event); };
    const escape = event => { if (event.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('beforeinstallprompt', capture);
    window.addEventListener('keydown', escape);
    return () => { window.removeEventListener('beforeinstallprompt', capture); window.removeEventListener('keydown', escape); };
  }, []);
  const install = async () => {
    if (installPrompt) { await installPrompt.prompt(); await installPrompt.userChoice; setInstallPrompt(null); }
    else dialog.current?.showModal();
  };
  return <div className="site-shell">
    <header className="site-header">
      <Link className="brand" to="/" aria-label="NoteSecure home"><LogoMark/><span className="brand-name"><span>Note</span>Secure</span></Link>
      <nav id="site-navigation" className={menuOpen ? 'site-nav is-open' : 'site-nav'} aria-label="Main navigation">
        <NavLink end className="nav-link" to="/"><Link2 size={17}/><span>Create link</span></NavLink>
        <NavLink className="nav-link" to="/clip"><FolderLock size={17}/><span>Rooms</span></NavLink>
        <NavLink className="nav-link" to="/savr"><Radio size={17}/><span>SSAVR</span></NavLink>
        <NavLink className="nav-link" to="/privacy"><ShieldCheck size={17}/><span>Privacy</span></NavLink>
      </nav>
      <div className="header-actions">
        <button className="install-app" type="button" onClick={install}><Download size={17}/><span>Install app</span></button>
        <button className="theme-toggle" type="button" onClick={() => setTheme(dark ? 'light' : 'dark')} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>{dark ? <Sun size={19}/> : <Moon size={19}/>}</button>
        <button className="menu-toggle" type="button" aria-controls="site-navigation" aria-expanded={menuOpen} aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={21}/> : <Menu size={21}/>}</button>
      </div>
    </header>
    <main className="site-main">{siteStatus?.active?<section className="maintenance-card"><span>{siteStatus.emoji}</span><p className="eyebrow">TEMPORARILY UNAVAILABLE</p><h1>We’ll be back soon.</h1><p>{siteStatus.message}</p></section>:children}</main>
    <footer className="site-footer"><span>NoteSecure <span aria-hidden="true">·</span> A little less friction. A little more privacy.</span><div><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link></div></footer>
    <dialog className="install-dialog" ref={dialog} onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}>
      <button className="dialog-close" aria-label="Close installation instructions" onClick={() => dialog.current.close()}><X size={20}/></button>
      <Download size={26}/><h2>Keep NoteSecure close</h2>
      <p>On iPhone or iPad, open this site in Safari, tap Share, then choose “Add to Home Screen”.</p>
      <p>On Android or desktop, open your browser menu and choose “Install app” or “Add to Home screen” if available.</p>
      <button className="primary" onClick={() => dialog.current.close()}>Got it</button>
    </dialog>
    {!siteStatus?.active&&<SupportChat/>}
  </div>;
}
