import mongoose from 'mongoose';

const schema=new mongoose.Schema({
  resourceType:{type:String,required:true,enum:['note','room']},
  resourceKey:{type:String,required:true,maxlength:80,index:true},
  reason:{type:String,required:true,enum:['spam','harassment','illegal','rights','security','other']},
  details:{type:String,default:'',maxlength:1000},
  status:{type:String,default:'open',enum:['open','reviewed','closed']},
  expiresAt:{type:Date,required:true,index:{expireAfterSeconds:0}}
},{timestamps:true});

schema.index({resourceType:1,resourceKey:1,createdAt:-1});
export default mongoose.model('AbuseReport',schema);
