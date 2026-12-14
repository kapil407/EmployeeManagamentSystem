import mongoose from "mongoose";

const userId = { type: mongoose.Schema.Types.ObjectId, ref: "User" };

const announcementSchema = new mongoose.Schema({
  admin: { ...userId, required: true },
  sender: { ...userId, required: true },
  senderName: { type: String, trim: true },
  audience: { type: String, enum: ["organization", "team"], required: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  message: { type: String, required: true, trim: true, maxlength: 4000 },
  recipients: [userId],
  readBy: [userId],
}, { timestamps: true });

announcementSchema.index({ admin: 1, recipients: 1, createdAt: -1 });
announcementSchema.index({ admin: 1, sender: 1, createdAt: -1 });

export default mongoose.model("Announcement", announcementSchema);
