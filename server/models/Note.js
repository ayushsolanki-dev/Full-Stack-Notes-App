import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 120 },
  content: { type: String, default: '', maxlength: 10000 },
  pinned: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model('Note', noteSchema);
