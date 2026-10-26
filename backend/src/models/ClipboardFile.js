import mongoose from 'mongoose';
const schema = new mongoose.Schema({room:{type:mongoose.Schema.Types.ObjectId,ref:'ClipboardRoom',required:true,index:true},name:{type:String,required:true,maxlength:180},mimeType:{type:String,required:true,maxlength:120},size:{type:Number,required:true},data:{type:Buffer,select:false},gridFsId:{type:mongoose.Schema.Types.ObjectId},uploaderName:{type:String,required:true,maxlength:32},expiresAt:{type:Date,required:true,index:true}},{timestamps:true});
export default mongoose.model('ClipboardFile',schema);
