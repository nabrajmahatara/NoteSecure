import { request } from './api.js';
const headers=token=>({'x-admin-token':token});
export const adminLogin=data=>request('/admin/login',{method:'POST',body:JSON.stringify(data)});
export const adminSummary=token=>request('/admin/summary',{headers:headers(token)});
export const adminAnalytics=token=>request('/admin/analytics',{headers:headers(token)});
export const moderate=(token,data)=>request('/admin/moderate',{method:'POST',headers:headers(token),body:JSON.stringify(data)});
export const recoverRoom=(token,data)=>request('/admin/rooms/recovery',{method:'POST',headers:headers(token),body:JSON.stringify(data)});
export const setSsavrPaused=(token,paused)=>request('/admin/ssavr',{method:'POST',headers:headers(token),body:JSON.stringify({paused})});
