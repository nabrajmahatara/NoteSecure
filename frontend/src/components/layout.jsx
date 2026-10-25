import { Link } from 'react-router-dom';

function LogoMark() {
  return <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true"><rect x=".75" y=".75" width="30.5" height="30.5" rx="8.25"/><path d="M10 21V11l12 10V11"/><path className="brand-spark" d="M20.8 8.8 23 11l-2.2 2.2M23 11h-5.4"/></svg>;
}

export function Layout({ children }) {
  return <><header><Link className="brand" to="/"><LogoMark/><span className="brand-name"><span>Note</span>Secure</span></Link><nav><Link to="/clip">Clipboard</Link><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link></nav></header><main>{children}</main><footer>NoteSecure · Share thoughtfully. Links are only as private as the people you send them to.</footer></>;
}
