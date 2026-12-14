import mongoose from "mongoose";

const stateSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  key: { type: String, required: true },
  readAt: { type: Date },
  dismissedAt: { type: Date },
});

stateSchema.index({ employee: 1, key: 1 }, { unique: true });

export default mongoose.model("EmployeeNotificationState", stateSchema);
