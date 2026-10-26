import mongoose from 'mongoose';

// Deliberately contains only an action label and the temporary display name.
// It never stores room text, passwords, tokens, or network information.
const schema = new mongoose.Schema({
  room:{type:mongoose.Schema.Types.ObjectId,ref:'ClipboardRoom',required:true,index:true},
  actorName:{type:String,required:true,maxlength:32},
  type:{type:String,required:true,enum:['text_updated','file_uploaded','file_deleted','uploads_locked','uploads_unlocked']},
  fileName:{type:String,maxlength:180},
  expiresAt:{type:Date,required:true,index:{expireAfterSeconds:0}}
},{timestamps:true});

schema.index({room:1,createdAt:-1});
export default mongoose.model('ClipboardActivity',schema);
