import mongoose from 'mongoose';

const NoteViewSchema = new mongoose.Schema({
  note: { type: mongoose.Schema.Types.ObjectId, ref: 'Note', required: true, index: true },
  viewerHash: { type: String, required: true },
  expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } }
}, { timestamps: true });

NoteViewSchema.index({ note: 1, viewerHash: 1 }, { unique: true });
export default mongoose.model('NoteView', NoteViewSchema);
