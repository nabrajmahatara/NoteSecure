import { z } from 'zod';
import AbuseReport from '../models/AbuseReport.js';
import Note from '../models/Note.js';
import ClipboardRoom from '../models/ClipboardRoom.js';
import ClipboardParticipant from '../models/ClipboardParticipant.js';
import { roomTokenHash } from '../middleware/auth.js';
import { isDead } from '../services/noteService.js';

const reportSchema=z.object({resourceType:z.enum(['note','room']),resourceKey:z.string().trim().toLowerCase().min(3).max(80),reason:z.enum(['spam','harassment','illegal','rights','security','other']),details:z.string().trim().max(1000).default('')});
const ninetyDays=()=>new Date(Date.now()+90*24*60*60*1000);

export async function createReport(req,res,next){try{
  const data=reportSchema.parse(req.body);
  if(data.resourceType==='note'){
    const note=await Note.findOne({slug:data.resourceKey});
    if(isDead(note)){const error=Error('This item is unavailable');error.status=404;error.expose=true;throw error;}
  }else{
    const room=await ClipboardRoom.findOne({code:data.resourceKey});
    const tokenHash=roomTokenHash(req);
    const participant=room&&tokenHash?await ClipboardParticipant.exists({room:room._id,tokenHash,expiresAt:{$gt:new Date()}}):null;
    if(!room||room.expiresAt<=new Date()||!participant){const error=Error('Room authorization required');error.status=403;error.expose=true;throw error;}
  }
  await AbuseReport.create({...data,expiresAt:ninetyDays()});const count=await AbuseReport.countDocuments({resourceType:data.resourceType,resourceKey:data.resourceKey});const model=data.resourceType==='note'?Note:ClipboardRoom;const field=data.resourceType==='note'?'slug':'code';await model.updateOne({[field]:data.resourceKey},{$inc:{reportCount:1}});if(count>=10)await model.updateOne({[field]:data.resourceKey,frozenAt:null},{$set:{frozenAt:new Date()}});
  res.status(201).json({message:'Report received. Thank you for helping keep NoteSecure safe.'});
}catch(error){next(error);}}
