import mongoose from 'mongoose';
const schema = new mongoose.Schema({room:{type:mongoose.Schema.Types.ObjectId,ref:'ClipboardRoom',required:true,index:true},name:{type:String,required:true,maxlength:32},tokenHash:{type:String,required:true,select:false,index:true},expiresAt:{type:Date,required:true,index:{expireAfterSeconds:0}}},{timestamps:true});
schema.index({room:1,tokenHash:1},{unique:true});
export default mongoose.model('ClipboardParticipant',schema);
