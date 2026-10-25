import express from 'express';
import { read, update } from '../controllers/savrController.js';
const router=express.Router();
router.get('/',read);router.put('/',update);
export default router;
