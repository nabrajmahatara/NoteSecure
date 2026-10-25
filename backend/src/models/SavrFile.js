import mongoose from 'mongoose';
const schema=new mongoose.Schema({networkHash:{type:String,required:true,index:true},name:{type:String,required:true,maxlength:180},mimeType:{type:String,required:true,maxlength:120},size:{type:Number,required:true},data:{type:Buffer,required:true,select:false},expiresAt:{type:Date,required:true,index:{expireAfterSeconds:0}}},{timestamps:true});
export default mongoose.model('SavrFile',schema);
