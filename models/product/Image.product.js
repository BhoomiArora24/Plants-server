import mongoose from "mongoose";

const imageSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "item",
    required: true,
  },
  imageUrl: { 
    type: [String],
    required: true,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "employe",
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "employe",
  },
}, { timestamps: true });
const imageModel = mongoose.model('image', imageSchema);
export default imageModel;