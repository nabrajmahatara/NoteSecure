import express from 'express';
import { download, downloadAll, read, remove, update, upload } from '../controllers/savrController.js';
const router=express.Router();
router.get('/',read);router.put('/',update);router.post('/files',express.raw({type:'application/octet-stream',limit:'25mb'}),upload);router.get('/files/archive.zip',downloadAll);router.get('/files/:fileId',download);router.delete('/files/:fileId',remove);
export default router;
