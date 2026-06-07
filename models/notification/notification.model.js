import mongoose from "mongoose";

const NotificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },

    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ["order", "shipping", "marketing", "restock"],
      required: true,
    },

    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("notification", NotificationSchema);
