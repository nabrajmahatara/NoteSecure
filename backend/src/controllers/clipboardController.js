import argon2 from 'argon2';
import mongoose from 'mongoose';
import { ZipArchive } from 'archiver';
import { z } from 'zod';
import ClipboardRoom from '../models/ClipboardRoom.js';
import ClipboardParticipant from '../models/ClipboardParticipant.js';
import ClipboardFile from '../models/ClipboardFile.js';
import ClipboardActivity from '../models/ClipboardActivity.js';
import { hash, token } from '../utils/tokens.js';
import { roomTokenHash } from '../middleware/auth.js';

const roomCode = name => name.trim().toLowerCase();
const sevenDays = () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
const recoveryFor = () => new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
const active = room => room && !room.frozenAt && !room.deletedAt && room.expiresAt > new Date();
const roomNameSchema=z.string().trim().toLowerCase().regex(/^[a-z0-9-]{3,60}$/,'Room names use 3–60 lowercase letters, numbers, or hyphens.');
const joinSchema = z.object({name:z.string().trim().min(2).max(32),password:z.string().min(4).max(128)});
const createSchema=joinSchema.extend({roomName:roomNameSchema,password:z.string().min(4).max(128)});
const textSchema = z.object({content:z.string().max(50000),revision:z.preprocess(value=>value==null?undefined:value,z.coerce.number().int().positive().default(1))});
const MAX_FILE_BYTES=25*1024*1024;
const bucket=()=>new mongoose.mongo.GridFSBucket(mongoose.connection.db,{bucketName:'clipboardUploads'});
const fileView=file=>({id:String(file._id),name:file.name,mimeType:file.mimeType,size:file.size,uploaderName:file.uploaderName,createdAt:file.createdAt,expiresAt:file.expiresAt});
const storeInGridFs=(data,name,mimeType,metadata)=>new Promise((resolve,reject)=>{const stream=bucket().openUploadStream(name,{contentType:mimeType,metadata});stream.once('error',reject);stream.once('finish',()=>resolve(stream.id));stream.end(data);});
const readGridFs=async id=>{const chunks=[];for await(const chunk of bucket().openDownloadStream(id))chunks.push(chunk);return Buffer.concat(chunks);};
const zipName=name=>name.replace(/[\\/\0]/g,'_');
const activityView=entry=>({id:String(entry._id),actorName:entry.actorName,type:entry.type,fileName:entry.fileName,createdAt:entry.createdAt});
const recordActivity=(room,participant,type,fileName)=>ClipboardActivity.create({room:room._id,actorName:participant.name,type,fileName,expiresAt:room.expiresAt});
async function sendArchive(res,files,name){res.set({'Content-Type':'application/zip','Content-Disposition':`attachment; filename="${name}"`,'Cache-Control':'no-store'});const archive=new ZipArchive({zlib:{level:6}});archive.on('error',error=>res.destroy(error));archive.pipe(res);for(const file of files){if(file.gridFsId)archive.append(bucket().openDownloadStream(file.gridFsId),{name:zipName(file.name)});else if(file.data)archive.append(file.data,{name:zipName(file.name)});}await archive.finalize();}

async function requireRoom(code) {
  const room = await ClipboardRoom.findOne({code:roomNameSchema.parse(code)}).select('+passwordHash +ownerTokenHash');
  if (!active(room)) { const error=Error('Unable to access this room'); error.status=404; error.expose=true; throw error; }
  return room;
}
async function authorize(req) {
  const room = await requireRoom(req.params.roomCode);
  const tokenHash = roomTokenHash(req);
  if (!tokenHash) { const error=Error('Room authorization required'); error.status=403; error.expose=true; throw error; }
  const participant = await ClipboardParticipant.findOne({room:room._id,tokenHash,expiresAt:{$gt:new Date()}}).select('+tokenHash');
  if (!participant) { const error=Error('Room authorization required'); error.status=403; error.expose=true; throw error; }
  return {room,participant,isOwner:room.ownerTokenHash===tokenHash};
}
async function publicRoom(room,isOwner=false) {
  const [participants,files,activity] = await Promise.all([
    ClipboardParticipant.find({room:room._id,expiresAt:{$gt:new Date()}}).select('name createdAt').sort({createdAt:1}).lean(),
    ClipboardFile.find({room:room._id,expiresAt:{$gt:new Date()}}).select('name mimeType size uploaderName createdAt').sort({createdAt:-1}).lean(),
    ClipboardActivity.find({room:room._id,expiresAt:{$gt:new Date()}}).select('actorName type fileName createdAt').sort({createdAt:-1}).limit(30).lean()
  ]);
  return {code:room.code,content:room.content,expiresAt:room.expiresAt,updatedAt:room.updatedAt,revision:room.revision,uploadsLocked:Boolean(room.uploadsLocked),isOwner,participants:participants.map(person=>({id:String(person._id),name:person.name,joinedAt:person.createdAt})),files:files.map(fileView),activity:activity.map(activityView)};
}

export async function createRoom(req,res,next) { try { const data=createSchema.parse(req.body); const rawToken=token(); const expiresAt=sevenDays(); const room=await ClipboardRoom.create({code:roomCode(data.roomName),passwordHash:await argon2.hash(data.password,{type:argon2.argon2id}),ownerTokenHash:hash(rawToken),expiresAt}); await ClipboardParticipant.create({room:room._id,name:data.name,tokenHash:hash(rawToken),expiresAt}); res.status(201).json({room:await publicRoom(room,true),token:rawToken}); } catch(error) { if(error?.code===11000){error=Error('That room name is already in use. Choose another name.');error.status=409;error.expose=true;} next(error); } }
export async function join(req,res,next) { try { const data=joinSchema.parse(req.body); const room=await requireRoom(req.params.roomCode); if (!await argon2.verify(room.passwordHash,data.password)) { const error=Error('Unable to join this room'); error.status=401; error.expose=true; throw error; } const rawToken=token(); await ClipboardParticipant.create({room:room._id,name:data.name,tokenHash:hash(rawToken),expiresAt:room.expiresAt}); res.json({room:await publicRoom(room),token:rawToken}); } catch(error) { next(error); } }
export async function read(req,res,next) { try { const {room,isOwner}=await authorize(req); res.set('Cache-Control','no-store').json({room:await publicRoom(room,isOwner)}); } catch(error) { next(error); } }
export async function update(req,res,next) { try { const {room,participant,isOwner}=await authorize(req); const data=textSchema.parse(req.body); const saved=await ClipboardRoom.findOneAndUpdate({_id:room._id,revision:data.revision},{$set:{content:data.content},$inc:{revision:1}},{new:true}); if (!saved) { const error=Error('Room changed by another participant. Refresh and try again.'); error.status=409; error.expose=true; throw error; } if(room.content!==data.content)await recordActivity(saved,participant,'text_updated'); req.io?.to(`clip:${room.code}`).emit('clipboard:updated',{room:await publicRoom(saved,isOwner)}); res.json({room:await publicRoom(saved,isOwner)}); } catch(error) { next(error); } }
export async function clear(req,res,next) { try { const {room}=await authorize(req); room.content=''; room.revision++; await room.save(); res.status(204).end(); } catch(error) { next(error); } }
const ownerOnly=access=>{if(!access.isOwner){const error=Error('Room owner authorization required');error.status=403;error.expose=true;throw error;}return access.room;};
export async function updateSettings(req,res,next){try{const access=await authorize(req);const room=ownerOnly(access);const data=z.object({uploadsLocked:z.boolean()}).parse(req.body);const changed=room.uploadsLocked!==data.uploadsLocked;room.uploadsLocked=data.uploadsLocked;await room.save();if(changed)await recordActivity(room,access.participant,data.uploadsLocked?'uploads_locked':'uploads_unlocked');res.json({room:await publicRoom(room,true)});}catch(error){next(error)}}
export async function removeParticipant(req,res,next){try{const access=await authorize(req);const room=ownerOnly(access);const participant=await ClipboardParticipant.findOne({_id:req.params.participantId,room:room._id}).select('+tokenHash');if(!participant){const error=Error('Participant is unavailable');error.status=404;error.expose=true;throw error;}if(participant.tokenHash===room.ownerTokenHash){const error=Error('The room owner cannot be removed');error.status=400;error.expose=true;throw error;}await participant.deleteOne();res.status(204).end();}catch(error){next(error)}}
export async function endRoom(req,res,next){try{const access=await authorize(req);const room=ownerOnly(access);const recoveryExpiresAt=recoveryFor();await Promise.all([ClipboardRoom.updateOne({_id:room._id},{$set:{deletedAt:new Date(),recoveryExpiresAt,expiresAt:recoveryExpiresAt,uploadsLocked:true}}),ClipboardFile.updateMany({room:room._id},{$set:{expiresAt:recoveryExpiresAt}}),ClipboardParticipant.updateMany({room:room._id},{$set:{expiresAt:recoveryExpiresAt}}),ClipboardActivity.updateMany({room:room._id},{$set:{expiresAt:recoveryExpiresAt}})]);req.io?.to(`clip:${room.code}`).emit('clipboard:expired');res.status(204).end();}catch(error){next(error)}}
export async function upload(req,res,next) { try { const {room,participant}=await authorize(req); if(room.uploadsLocked){const error=Error('The room owner has locked uploads');error.status=403;error.expose=true;throw error;} const name=z.string().trim().min(1).max(180).parse(req.get('x-file-name') || ''); const mimeType=z.string().trim().min(1).max(120).parse(req.get('x-file-type') || 'application/octet-stream'); if (!Buffer.isBuffer(req.body) || req.body.length===0) { const error=Error('Choose a file to upload'); error.status=400; error.expose=true; throw error; } if (req.body.length>MAX_FILE_BYTES) { const error=Error('Files must be 25 MB or smaller'); error.status=413; error.expose=true; throw error; } const gridFsId=await storeInGridFs(req.body,name,mimeType,{room:String(room._id),expiresAt:room.expiresAt}); const file=await ClipboardFile.create({room:room._id,name,mimeType,size:req.body.length,gridFsId,uploaderName:participant.name,expiresAt:room.expiresAt}); await recordActivity(room,participant,'file_uploaded',file.name); res.status(201).json({file:fileView(file)}); } catch(error) { next(error); } }
export async function remove(req,res,next) { try { const {room,participant}=await authorize(req); const file=await ClipboardFile.findOne({_id:req.params.fileId,room:room._id}); if (!file) { const error=Error('File unavailable or already deleted'); error.status=404; error.expose=true; throw error; } if(file.gridFsId)await bucket().delete(file.gridFsId).catch(error=>{if(error.code!==26)throw error;}); await file.deleteOne(); await recordActivity(room,participant,'file_deleted',file.name); res.status(204).end(); } catch(error) { next(error); } }
export async function cleanupExpiredClipboardFiles(){const expired=await ClipboardFile.find({expiresAt:{$lte:new Date()}}).select('gridFsId').lean();for(const file of expired){if(file.gridFsId)await bucket().delete(file.gridFsId).catch(()=>{});}if(expired.length)await ClipboardFile.deleteMany({_id:{$in:expired.map(file=>file._id)}});}
export async function download(req,res,next) { try { const {room}=await authorize(req); const file=await ClipboardFile.findOne({_id:req.params.fileId,room:room._id,expiresAt:{$gt:new Date()}}).select('name mimeType size gridFsId +data'); if (!file) { const error=Error('File unavailable or expired'); error.status=404; error.expose=true; throw error; } const data=file.gridFsId?await readGridFs(file.gridFsId):file.data;if(!data){const error=Error('File data is unavailable');error.status=404;error.expose=true;throw error;} res.set({'Content-Type':file.mimeType,'Content-Length':String(data.length),'Content-Disposition':`attachment; filename="${file.name.replace(/["\\]/g,'_')}"`,'Cache-Control':'no-store'}).send(data); } catch(error) { next(error); } }
export async function downloadAll(req,res,next) { try { const {room}=await authorize(req); const files=await ClipboardFile.find({room:room._id,expiresAt:{$gt:new Date()}}).select('name gridFsId +data').sort({createdAt:1});if(!files.length){const error=Error('No files are available to download');error.status=404;error.expose=true;throw error;}await sendArchive(res,files,`notesecure-room-${room.code}.zip`); } catch(error) { next(error); } }
