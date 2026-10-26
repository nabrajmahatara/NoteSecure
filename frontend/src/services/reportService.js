import { request } from './api.js';
export const submitReport=(data,headers={})=>request('/reports',{method:'POST',headers,body:JSON.stringify(data)});
