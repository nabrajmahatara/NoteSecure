import express from 'express';
import { download, read, update, upload } from '../controllers/savrController.js';
const router=express.Router();
router.get('/',read);router.put('/',update);router.post('/files',express.raw({type:'application/octet-stream',limit:'10mb'}),upload);router.get('/files/:fileId',download);
export default router;
