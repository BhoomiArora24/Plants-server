import mongoose from "mongoose";

const cancelOrderSchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },

    cancelReason: {
      type: String,
      required: true,
    },

    cancelledBy: {
      type: String,
      enum: ["user", "admin", "system"],
      default: "user",
    },

    delhiveryWaybill: {
      type: String,
    },

    delhiveryStatus: {
      type: String,
      enum: ["pending", "cancelled", "failed"],
      default: "pending",
    },

    refundStatus: {
      type: String,
      enum: ["not_applicable", "pending", "completed", "failed"],
      default: "not_applicable",
    }
  },
  { timestamps: true }
);

export default mongoose.model("CancelOrder", cancelOrderSchema);
