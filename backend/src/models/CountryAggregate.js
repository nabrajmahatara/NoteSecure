import mongoose from 'mongoose';
const schema=new mongoose.Schema({countryCode:{type:String,required:true,unique:true,maxlength:2},totalVisits:{type:Number,default:0,min:0},lastSeenAt:{type:Date,required:true}},{timestamps:true});
export default mongoose.model('CountryAggregate',schema);
