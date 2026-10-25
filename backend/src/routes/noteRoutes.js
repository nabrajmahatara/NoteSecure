import { Router } from 'express'; import { createNote,getNote,unlock,updateNote,deleteNote,likeNote } from '../controllers/noteController.js';
const r=Router();r.post('/',createNote);r.get('/:slug',getNote);r.post('/:slug/unlock',unlock);r.post('/:slug/like',likeNote);r.put('/:slug',updateNote);r.delete('/:slug',deleteNote);export default r;
