import mongoose from "mongoose";

const notifySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },

    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "item",
      required: true,
    },

    variantLabel: {
      type: String,
      default: null,
    },

    color: {
      type: String,
      default: null,
    },

    notified: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model("NotifyRequest", notifySchema);
