import mongoose from 'mongoose';

const schema=new mongoose.Schema({sessionHash:{type:String,required:true,index:true,select:false},name:{type:String,trim:true,maxlength:40,default:'Visitor'},message:{type:String,required:true,trim:true,maxlength:1200},fromAdmin:{type:Boolean,default:false},expiresAt:{type:Date,required:true,index:{expireAfterSeconds:0}}},{timestamps:true});
schema.index({sessionHash:1,createdAt:1});
export default mongoose.model('SupportMessage',schema);
