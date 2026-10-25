import mongoose from 'mongoose';
const schema=new mongoose.Schema({networkHash:{type:String,required:true,index:true},name:{type:String,required:true,maxlength:180},mimeType:{type:String,required:true,maxlength:120},size:{type:Number,required:true},data:{type:Buffer,select:false},gridFsId:{type:mongoose.Schema.Types.ObjectId},expiresAt:{type:Date,required:true,index:true}},{timestamps:true});
export default mongoose.model('SavrFile',schema);
