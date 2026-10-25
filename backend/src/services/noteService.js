import argon2 from 'argon2'; import Note from '../models/Note.js'; import { hash, slug, token } from '../utils/tokens.js';
const reserved = new Set(['api','clip','privacy','terms','edit']);
export const isDead = n => !n || n.deletedAt || n.consumedAt || (n.expiresAt && n.expiresAt <= new Date());
export async function create(data) { let id=data.customSlug || slug(); if (reserved.has(id)) { const e=Error('Reserved URL'); e.status=400;e.expose=true;throw e; } const editToken=token(); const passwordHash=data.password ? await argon2.hash(data.password,{type:argon2.argon2id}) : null; const note=await Note.create({...data,slug:id,passwordHash,editTokenHash:hash(editToken)}); return {note,editToken}; }
export async function findActive(id) { const note=await Note.findOne({slug:id}).select('+editTokenHash'); if (isDead(note)) { const e=Error(!note?'Note not found':note.consumedAt?'This note has already been consumed':'This note is unavailable'); e.status=404;e.expose=true;throw e;} return note; }
export const publicNote = n => ({slug:n.slug,title:n.title,content:n.content,linkMode:n.linkMode,likes:n.likes || 0,expiresAt:n.expiresAt,revision:n.revision,protected:Boolean(n.passwordHash)});
