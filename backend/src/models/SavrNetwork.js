import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  networkHash:{type:String,required:true,unique:true,index:true},
  content:{type:String,default:''},
  revision:{type:Number,default:1},
  expiresAt:{type:Date,required:true,index:{expireAfterSeconds:0}}
},{timestamps:true});
export default mongoose.model('SavrNetwork',schema);
