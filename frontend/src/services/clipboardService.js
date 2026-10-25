import { API, request } from './api.js';
export const createRoom=data=>request('/clipboard/rooms',{method:'POST',body:JSON.stringify(data)});
export const joinRoom=(code,data)=>request(`/clipboard/rooms/${code}/join`,{method:'POST',body:JSON.stringify(data)});
export const room=(code,token)=>request(`/clipboard/rooms/${code}`,{headers:{'x-room-token':token}});
export const updateRoom=(code,token,data)=>request(`/clipboard/rooms/${code}`,{method:'PUT',headers:{'x-room-token':token},body:JSON.stringify(data)});
export const uploadFile=(code,token,file)=>request(`/clipboard/rooms/${code}/files`,{method:'POST',headers:{'Content-Type':'application/octet-stream','x-room-token':token,'x-file-name':file.name,'x-file-type':file.type||'application/octet-stream'},body:file});
export async function downloadFile(code,token,file) { const response=await fetch(`${API}/clipboard/rooms/${code}/files/${file.id}`,{headers:{'x-room-token':token}}); if(!response.ok){const data=await response.json().catch(()=>({}));throw new Error(data.error||'Download failed');} const url=URL.createObjectURL(await response.blob()); const anchor=document.createElement('a');anchor.href=url;anchor.download=file.name;anchor.click();URL.revokeObjectURL(url); }
