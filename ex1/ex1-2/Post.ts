import mongoose from 'mongoose';

const { Schema, model, models } = mongoose;

const PostSchema = new Schema({
  authorUid: { type: String, required: true, index: true },
  username: { type: String, required: true },
  caption: { type: String, required: true, maxlength: 1000 },
  mediaUrl: { type: String, required: true },
}, { timestamps: true, strict: 'throw' });
PostSchema.index({ createdAt: -1 });

export const PostModel = models.Post ?? model('Post', PostSchema);
