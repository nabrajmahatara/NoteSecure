import { Router } from 'express'; import { createNote,getNote,unlock,updateNote,deleteNote } from '../controllers/noteController.js';
const r=Router();r.post('/',createNote);r.get('/:slug',getNote);r.post('/:slug/unlock',unlock);r.put('/:slug',updateNote);r.delete('/:slug',deleteNote);export default r;
