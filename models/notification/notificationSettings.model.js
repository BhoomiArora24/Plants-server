import mongoose from "mongoose";

const NotificationSettingsSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true },

  emailNotifications: { type: Boolean, default: true },
  pushNotifications: { type: Boolean, default: true },
  marketingUpdates: { type: Boolean, default: false },

}, { timestamps: true });

export default mongoose.model("notificationSettings", NotificationSettingsSchema);
