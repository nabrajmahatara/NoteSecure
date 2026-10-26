import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { createReport } from '../controllers/reportController.js';

const router=Router();
const limiter=rateLimit({windowMs:60*60*1000,max:5,standardHeaders:true,legacyHeaders:false,message:{error:'Too many reports from this network. Try again later.'}});
router.post('/',limiter,createReport);
export default router;
