import mongoose from "mongoose";

const colorSchema = new mongoose.Schema(
  {
    color: {
      type: String,
      required: true,
      trim: true,
    },
    // Only one image per color
    imageWithPlant: {
      type: String,
      required: true,
    }
  },
  { _id: false }
);

const potSchema = new mongoose.Schema(
  {
    potId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "item",
      required: true,
    },
    priceWithPot: {
      type: Number,
      required: true,
      min: 0,
    },
    offerPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    availableColors: {
      type: [colorSchema],
      validate: [(v) => v.length > 0, "At least one color is required."],
    },
  },
  { _id: false }
);

const sizeSchema = new mongoose.Schema(
  {
    size: {
      type: String,
      enum: ["Small", "Medium", "Large"],
      required: true,
    },
    shippingInfo: {
      length: { type: Number, default: 10, min: 0 },
      breadth: { type: Number, default: 10, min: 0 },
      height: { type: Number, default: 10, min: 0 },
      weight: { type: Number, default: 0.5, min: 0 },
    },
    potsList: {
      type: [potSchema],
      validate: [(v) => v.length > 0, "At least one pot must be listed."],
    },
  },
  { _id: false }
);

const plantSchema = new mongoose.Schema(
  {
    plantId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "item",
      index: true,
    },
    availableSizes: {
      type: [sizeSchema]
    },
    isActive: { type: Boolean, default: true },
    rating :{
      type:Number
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "employe" },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "employe" },
  },
  { timestamps: true }
);

const plantModel = mongoose.model("Plant", plantSchema);
export default plantModel;