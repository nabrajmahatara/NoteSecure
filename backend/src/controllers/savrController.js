import { z } from 'zod';
import SavrNetwork from '../models/SavrNetwork.js';
import { networkHash } from '../utils/network.js';
const contentSchema=z.object({content:z.string().max(50000)});
const expiry=()=>new Date(Date.now()+7*24*60*60*1000);
const key=req=>networkHash(req.headers,req.ip || req.socket?.remoteAddress);
const view=item=>({content:item.content,revision:item.revision,updatedAt:item.updatedAt,expiresAt:item.expiresAt});
async function findOrCreate(req) { const hashed=key(req); let item=await SavrNetwork.findOne({networkHash:hashed}); if(!item){try{item=await SavrNetwork.create({networkHash:hashed,expiresAt:expiry()});}catch(error){if(error?.code===11000)item=await SavrNetwork.findOne({networkHash:hashed});else throw error;}} if(item.expiresAt<=new Date()){item.content='';item.revision=1;item.expiresAt=expiry();await item.save();} return {item,hashed}; }
export async function read(req,res,next){try{const {item}=await findOrCreate(req);res.set('Cache-Control','no-store').json({savr:view(item)});}catch(error){next(error)}}
export async function update(req,res,next){try{const data=contentSchema.parse(req.body);const {item,hashed}=await findOrCreate(req);item.content=data.content;item.revision+=1;item.expiresAt=expiry();await item.save();const savr=view(item);req.io?.to(`savr:${hashed}`).emit('savr:updated',{savr});res.json({savr});}catch(error){next(error)}}
