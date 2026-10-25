import argon2 from 'argon2';
import { z } from 'zod';
import ClipboardRoom from '../models/ClipboardRoom.js';
import ClipboardParticipant from '../models/ClipboardParticipant.js';
import ClipboardFile from '../models/ClipboardFile.js';
import { hash, token } from '../utils/tokens.js';
import { roomTokenHash } from '../middleware/auth.js';

const roomCode = () => token(6).toUpperCase();
const sevenDays = () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
const active = room => room && room.expiresAt > new Date();
const joinSchema = z.object({name:z.string().trim().min(2).max(32),password:z.string().min(4).max(128)});
const textSchema = z.object({content:z.string().max(50000),revision:z.preprocess(value=>value==null?undefined:value,z.coerce.number().int().positive().default(1))});

async function requireRoom(code) {
  const room = await ClipboardRoom.findOne({code}).select('+passwordHash');
  if (!active(room)) { const error=Error('Room unavailable or expired'); error.status=404; error.expose=true; throw error; }
  return room;
}
async function authorize(req) {
  const room = await requireRoom(req.params.roomCode);
  const tokenHash = roomTokenHash(req);
  if (!tokenHash) { const error=Error('Room authorization required'); error.status=403; error.expose=true; throw error; }
  const participant = await ClipboardParticipant.findOne({room:room._id,tokenHash,expiresAt:{$gt:new Date()}}).select('+tokenHash');
  if (!participant) { const error=Error('Room authorization required'); error.status=403; error.expose=true; throw error; }
  return {room,participant};
}
async function publicRoom(room) {
  const [participants,files] = await Promise.all([
    ClipboardParticipant.find({room:room._id,expiresAt:{$gt:new Date()}}).select('name createdAt').sort({createdAt:1}).lean(),
    ClipboardFile.find({room:room._id,expiresAt:{$gt:new Date()}}).select('name mimeType size uploaderName createdAt').sort({createdAt:-1}).lean()
  ]);
  return {code:room.code,content:room.content,expiresAt:room.expiresAt,revision:room.revision,participants:participants.map(person=>({id:String(person._id),name:person.name,joinedAt:person.createdAt})),files:files.map(file=>({id:String(file._id),name:file.name,mimeType:file.mimeType,size:file.size,uploaderName:file.uploaderName,createdAt:file.createdAt}))};
}

export async function createRoom(req,res,next) { try { const data=joinSchema.parse(req.body); const rawToken=token(); const expiresAt=sevenDays(); const room=await ClipboardRoom.create({code:roomCode(),passwordHash:await argon2.hash(data.password,{type:argon2.argon2id}),expiresAt}); await ClipboardParticipant.create({room:room._id,name:data.name,tokenHash:hash(rawToken),expiresAt}); res.status(201).json({room:await publicRoom(room),token:rawToken}); } catch(error) { next(error); } }
export async function join(req,res,next) { try { const data=joinSchema.parse(req.body); const room=await requireRoom(req.params.roomCode); if (!await argon2.verify(room.passwordHash,data.password)) { const error=Error('Incorrect room password'); error.status=401; error.expose=true; throw error; } const rawToken=token(); await ClipboardParticipant.create({room:room._id,name:data.name,tokenHash:hash(rawToken),expiresAt:room.expiresAt}); res.json({room:await publicRoom(room),token:rawToken}); } catch(error) { next(error); } }
export async function read(req,res,next) { try { const {room}=await authorize(req); res.set('Cache-Control','no-store').json({room:await publicRoom(room)}); } catch(error) { next(error); } }
export async function update(req,res,next) { try { const {room}=await authorize(req); const data=textSchema.parse(req.body); const saved=await ClipboardRoom.findOneAndUpdate({_id:room._id,revision:data.revision},{$set:{content:data.content},$inc:{revision:1}},{new:true}); if (!saved) { const error=Error('Room changed by another participant. Refresh and try again.'); error.status=409; error.expose=true; throw error; } req.io?.to(`clip:${room.code}`).emit('clipboard:updated',{room:await publicRoom(saved)}); res.json({room:await publicRoom(saved)}); } catch(error) { next(error); } }
export async function clear(req,res,next) { try { const {room}=await authorize(req); room.content=''; room.revision++; await room.save(); res.status(204).end(); } catch(error) { next(error); } }
export async function upload(req,res,next) { try { const {room,participant}=await authorize(req); const name=z.string().trim().min(1).max(180).parse(req.get('x-file-name') || ''); const mimeType=z.string().trim().min(1).max(120).parse(req.get('x-file-type') || 'application/octet-stream'); if (!Buffer.isBuffer(req.body) || req.body.length===0) { const error=Error('Choose a file to upload'); error.status=400; error.expose=true; throw error; } if (req.body.length>10485760) { const error=Error('Files must be 10 MB or smaller'); error.status=413; error.expose=true; throw error; } const file=await ClipboardFile.create({room:room._id,name,mimeType,size:req.body.length,data:req.body,uploaderName:participant.name,expiresAt:room.expiresAt}); res.status(201).json({file:{id:String(file._id),name:file.name,mimeType:file.mimeType,size:file.size,uploaderName:file.uploaderName,createdAt:file.createdAt}}); } catch(error) { next(error); } }
export async function download(req,res,next) { try { const {room}=await authorize(req); const file=await ClipboardFile.findOne({_id:req.params.fileId,room:room._id,expiresAt:{$gt:new Date()}}).select('+data'); if (!file) { const error=Error('File unavailable or expired'); error.status=404; error.expose=true; throw error; } res.set({'Content-Type':file.mimeType,'Content-Length':String(file.size),'Content-Disposition':`attachment; filename="${file.name.replace(/["\\]/g,'_')}"`,'Cache-Control':'no-store'}).send(file.data); } catch(error) { next(error); } }
