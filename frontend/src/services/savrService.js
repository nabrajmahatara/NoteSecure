import { API, request } from './api.js';
export const getSavr=()=>request('/savr');
export const updateSavr=content=>request('/savr',{method:'PUT',body:JSON.stringify({content})});
export const uploadSavrFile=file=>request('/savr/files',{method:'POST',headers:{'Content-Type':'application/octet-stream','x-file-name':file.name,'x-file-type':file.type||'application/octet-stream'},body:file});
export async function downloadSavrFile(file){const response=await fetch(`${API}/savr/files/${file.id}`);if(!response.ok){const data=await response.json().catch(()=>({}));throw new Error(data.error||'Download failed')}const url=URL.createObjectURL(await response.blob());const anchor=document.createElement('a');anchor.href=url;anchor.download=file.name;anchor.click();URL.revokeObjectURL(url);}
