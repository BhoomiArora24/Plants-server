import mongoose from "mongoose";

const userRequestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: "true",
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      request: true,
    },
    imgae: {
      type: [String],
    },
    requestType:{
      type:String,
      enum:["replacement","refund","query"],
      required:true
    },
    requestStatus: {
      type: String,
      enum: ["pending", "in_review", "approved", "rejected", "resolved"],
      default: "pending",
    },
    orderId:{
      type:mongoose.Schema.Types.ObjectId,
      ref:"Order"
    },
    priority:{
      type:String,
      enum:["Low","High"],
      default:"High"
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
    },
  },
  { timestamps: true }
);

const Request = mongoose.model("Request", userRequestSchema);
export default Request;
