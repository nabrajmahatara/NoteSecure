import mongoose from 'mongoose';
const schema = new mongoose.Schema({room:{type:mongoose.Schema.Types.ObjectId,ref:'ClipboardRoom',required:true,index:true},name:{type:String,required:true,maxlength:180},mimeType:{type:String,required:true,maxlength:120},size:{type:Number,required:true,max:10485760},data:{type:Buffer,required:true,select:false},uploaderName:{type:String,required:true,maxlength:32},expiresAt:{type:Date,required:true,index:{expireAfterSeconds:0}}},{timestamps:true});
export default mongoose.model('ClipboardFile',schema);
