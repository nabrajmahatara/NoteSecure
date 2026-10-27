import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { visitorMessages,visitorSend } from '../controllers/supportController.js';
const router=Router();
const limiter=rateLimit({windowMs:15*60*1000,max:12,skipSuccessfulRequests:true,standardHeaders:true,legacyHeaders:false,message:{error:'Too many chat messages. Try again later.'}});
router.get('/',visitorMessages);router.post('/',limiter,visitorSend);
export default router;
