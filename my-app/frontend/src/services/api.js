const API=import.meta.env.VITE_API_URL||'http://localhost:3000/api';
export async function request(path,options={}){const r=await fetch(API+path,{headers:{'Content-Type':'application/json',...options.headers},...options});if(r.status===204)return null;const b=await r.json();if(!r.ok)throw Object.assign(new Error(b.error||'Request failed'),{status:r.status,data:b});return b}
export {API};
