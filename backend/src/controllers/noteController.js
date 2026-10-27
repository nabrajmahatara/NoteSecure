import argon2 from 'argon2';
import { z } from 'zod';
import { create, findActive, publicNote } from '../services/noteService.js';
import { editAuthorized } from '../middleware/auth.js';
import Note from '../models/Note.js';
import NoteView from '../models/NoteView.js';
import { env } from '../config/env.js';
import { hash } from '../utils/tokens.js';

const base = z.object({ title: z.string().max(100).optional().default(''), content: z.string().min(1).max(env.maxLength), linkMode: z.enum(['plain', 'clickable']).optional().default('plain'), expiry: z.enum(['1h', '24h', '7d', '1m', 'keep']).optional().default('keep'), deleteAfterRead: z.boolean().optional().default(false), customSlug: z.string().regex(/^[a-z0-9-]{3,60}$/).optional(), password: z.string().min(4).max(128).optional() });
const expires = period => { const date = new Date(); if (period === '1h') date.setHours(date.getHours() + 1); if (period === '24h') date.setDate(date.getDate() + 1); if (period === '7d') date.setDate(date.getDate() + 7); if (period === '1m') date.setMonth(date.getMonth() + 1); return period === 'keep' ? null : date; };
async function consumeIfNeeded(note) { if (!note.deleteAfterRead) return; const consumed = await Note.findOneAndUpdate({ _id: note._id, consumedAt: null }, { $set: { consumedAt: new Date() } }, { new: false }); if (!consumed) { const error = Error('This note has already been consumed'); error.status = 404; error.expose = true; throw error; } }
async function countView(note, request) {
  const viewerId = request.get('x-anonymous-session');
  if (viewerId && viewerId.length >= 20 && viewerId.length <= 200) {
    const viewerHash = hash(viewerId);
    const expiresAt = note.expiresAt || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);
    await NoteView.updateOne({ note: note._id, viewerHash }, { $setOnInsert: { note: note._id, viewerHash, expiresAt } }, { upsert: true });
  }
  const viewCount = await NoteView.countDocuments({ note: note._id });
  if (note.viewCount !== viewCount) await Note.updateOne({ _id: note._id }, { $set: { viewCount } });
  return { ...note.toObject(), viewCount };
}

export async function createNote(req, res, next) { try { const data = base.parse(req.body); const result = await create({ ...data, expiresAt: expires(data.expiry) }); res.status(201).json({ note: publicNote(result.note), editToken: result.editToken, url: `${env.publicUrl}/n/${result.note.slug}` }); } catch (error) { next(error); } }
export async function getNote(req, res, next) { try { const note = await findActive(req.params.slug); if (note.passwordHash) return res.status(401).json({ error: 'Password required', protected: true }); await consumeIfNeeded(note); const viewed = await countView(note, req); res.set('Cache-Control', 'no-store').json({ note: publicNote(viewed) }); } catch (error) { next(error); } }
export async function unlock(req, res, next) { try { const note = await findActive(req.params.slug); if (!note.passwordHash) return res.json({ note: publicNote(note) }); const password = z.object({ password: z.string().max(128) }).parse(req.body).password; if (!await argon2.verify(note.passwordHash, password)) { const error = Error('Incorrect password'); error.status = 401; error.expose = true; throw error; } await consumeIfNeeded(note); const viewed = await countView(note, req); res.set('Cache-Control', 'no-store').json({ note: publicNote(viewed) }); } catch (error) { next(error); } }
export async function updateNote(req, res, next) { try { const note = await findActive(req.params.slug); if (!editAuthorized(note, req)) { const error = Error('Editing authorization required'); error.status = 403; error.expose = true; throw error; } const data = base.pick({ title: true, content: true, password: true }).partial().extend({ revision: z.number().int().positive() }).parse(req.body); const update = { ...data, $inc: { revision: 1 } }; delete update.revision; if (data.password) update.passwordHash = await argon2.hash(data.password, { type: argon2.argon2id }); const saved = await Note.findOneAndUpdate({ _id: note._id, revision: data.revision }, update, { new: true }); if (!saved) { const error = Error('Revision conflict'); error.status = 409; error.expose = true; throw error; } req.io?.to(`note:${note.slug}`).emit('note:updated', { note: publicNote(saved) }); res.json({ note: publicNote(saved) }); } catch (error) { next(error); } }
export async function deleteNote(req, res, next) { try { const note = await findActive(req.params.slug); if (!editAuthorized(note, req)) { const error = Error('Deletion authorization required'); error.status = 403; error.expose = true; throw error; } await Promise.all([Note.updateOne({ _id: note._id }, { $set: { deletedAt: new Date() } }), NoteView.deleteMany({ note: note._id })]); req.io?.to(`note:${note.slug}`).emit('note:expired'); res.status(204).end(); } catch (error) { next(error); } }
export async function likeNote(req, res, next) { try { const note = await findActive(req.params.slug); const updated = await Note.findByIdAndUpdate(note._id, { $inc: { likes: 1 } }, { new: true }); res.json({ likes: updated.likes }); } catch (error) { next(error); } }
