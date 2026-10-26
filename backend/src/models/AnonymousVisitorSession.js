import mongoose from 'mongoose';
const schema=new mongoose.Schema({sessionHash:{type:String,required:true,unique:true,index:true},countryCode:{type:String,default:null,maxlength:2},lastSeenAt:{type:Date,required:true},expiresAt:{type:Date,required:true,index:{expireAfterSeconds:0}}},{timestamps:true});
export default mongoose.model('AnonymousVisitorSession',schema);
