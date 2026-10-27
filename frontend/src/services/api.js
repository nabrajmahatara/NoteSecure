const API=import.meta.env.VITE_API_URL||'http://localhost:3000/api';
const visitorSession=()=>{try{let id=sessionStorage.getItem('notesecure:visitor');if(!id){id=crypto.randomUUID();sessionStorage.setItem('notesecure:visitor',id)}return id}catch{return ''}};
export async function request(path,options={}){const visitor=visitorSession();const r=await fetch(API+path,{...options,headers:{'Content-Type':'application/json',...(visitor?{'x-anonymous-session':visitor}:{}),...options.headers}});if(r.status===204)return null;const b=await r.json();if(!r.ok)throw Object.assign(new Error(b.error||'Request failed'),{status:r.status,data:b});return b}
export async function warmApi(){const controller=new AbortController();const timeout=window.setTimeout(()=>controller.abort(),10000);try{await fetch(`${API}/health`,{cache:'no-store',signal:controller.signal});}catch{}finally{window.clearTimeout(timeout);}}
export const getSiteStatus=()=>request('/site-status');
export const getAnnouncements=()=>request('/announcements');
export {API};
