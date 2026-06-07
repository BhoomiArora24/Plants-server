import mongoose from "mongoose";

const offerBannerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    }, 
    description: {
      type: String,
      trim: true,
      default: null,
    },

    image: {
      type: String,
      required: true,
    },

    discountText: {
      type: String, 
      required: true,
    },

    redirectLink: {
      type: String, 
      default: null,
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const OfferBanner = mongoose.model("OfferBanner", offerBannerSchema);
export default OfferBanner;
