import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  mode: { type: String, enum: ["PENDING", "WORK", "LEAVE"], default: "PENDING" },
  workDate: String,
  slot: { type: Number, required: true },
  sessionId: { type: String, required: true },
  deviceName: String,
  browser: String,
  ipAddress: String,
  createdAt: Date,
  lastActiveAt: Date,
  loginAlerts: [{
    _id: false,
    id: String,
    browser: String,
    deviceName: String,
    ipAddress: String,
    createdAt: Date,
  }],
  refreshHash: { type: String, required: true, select: false },
  expiresAt: { type: Date, required: true, expires: 0 },
});

// A slot can have only one owner even when multiple logins race.
sessionSchema.index({ user: 1, slot: 1 }, {
  unique: true, partialFilterExpression: { slot: { $exists: true } },
});

export default mongoose.model("Session", sessionSchema);
