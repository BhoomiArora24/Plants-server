import mongoose from "mongoose";

// Color schema nested within each variant
const colorSchema = new mongoose.Schema(
  {
    color: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String, // Image URL for that color
      required: true,
    },
    stock: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { _id: false }
);

const variantSchema = new mongoose.Schema(
  {
    label: {
      type: String, // e.g., "Small", "Medium", "Large"
      required: true,
    },
    sellingPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    offerPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    dimensions: {
      length: { type: Number, default: 0 },
      breadth: { type: Number, default: 0 },
      height: { type: Number, default: 0 },
    },
    weight: {
      type: Number,
      default: 0,
    },
    variantImg: {
      type: String, // general image for this variant (optional)
    },

    // Color options available for this specific variant
    availableColors: {
      type: [colorSchema],
      validate: [(v) => v.length > 0, "At least one color is required."],
    },
  },
  { _id: false }
);

const itemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    subCategory: {
      type: [String],
      default: [],
    },
    tag: {
      type: [String],
      required: true,
    },
    description: {
      type: [String],
      required: true,
    },
    sellingPrice: {
      type: Number,
      min: 0,
    },
    offerPrice: {
      type: Number,
      min: 0,
    },
    bannerImg: {
      type: [String],
      required: true,
      validate: [(v) => v.length > 0, "At least one banner image is required."],
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
    },

    // Variants now include nested color options
    variants: {
      type: [variantSchema],
    },

    // Only used if product has no variants (like fertilizers, seeds, etc.)
    shippingInfo: {
      length: { type: Number, default: 0 },
      breadth: { type: Number, default: 0 },
      height: { type: Number, default: 0 },
      weight: { type: Number, default: 0 },
    },
    rating: {
      average: { type: Number, default: 0 },
      total: {
        type: Number,
        default: 0,
      },
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "employe",
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "employe",
    },
  },
  { timestamps: true }
);

const itemModel = mongoose.model("item", itemSchema);
export default itemModel;
