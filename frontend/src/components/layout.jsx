import { Link } from 'react-router-dom';

export function Layout({ children }) {
  return <><header><Link className="brand" to="/"><span className="brand-mark" aria-hidden="true">N</span><span className="brand-name">Note<span>Secure</span></span></Link><nav><Link to="/clip">Clipboard</Link><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link></nav></header><main>{children}</main><footer>NoteSecure · Share thoughtfully. Links are only as private as the people you send them to.</footer></>;
}
