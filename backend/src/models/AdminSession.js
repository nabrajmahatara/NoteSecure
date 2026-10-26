import mongoose from 'mongoose';
const schema=new mongoose.Schema({tokenHash:{type:String,required:true,unique:true,index:true},expiresAt:{type:Date,required:true,index:{expireAfterSeconds:0}}},{timestamps:true});
export default mongoose.model('AdminSession',schema);
