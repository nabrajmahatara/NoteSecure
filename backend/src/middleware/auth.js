import { hash } from '../utils/tokens.js';
export const editAuthorized = (note, req) => { const value = req.get('x-edit-token'); return value && hash(value) === note.editTokenHash; };
export const roomAuthorized = (room, req) => { const value=req.get('x-room-token'); return value && hash(value)===room.tokenHash; };
