import mongoose from 'mongoose';
const schema = new mongoose.Schema({code:{type:String,unique:true,required:true,index:true},content:{type:String,default:''},passwordHash:{type:String,required:true,select:false},ownerTokenHash:{type:String,required:true,select:false},uploadsLocked:{type:Boolean,default:false},expiresAt:{type:Date,required:true,index:{expireAfterSeconds:0}},revision:{type:Number,default:1}},{timestamps:true});
export default mongoose.model('ClipboardRoom', schema);
