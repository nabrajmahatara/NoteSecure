import { request } from './api.js';
export const getSupportMessages=()=>request('/support');
export const sendSupportMessage=data=>request('/support',{method:'POST',body:JSON.stringify(data)});
