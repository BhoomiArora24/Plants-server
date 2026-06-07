import mongoose from "mongoose";

const plantDetailsSchema = new mongoose.Schema(
  {
    plant: {
      type: mongoose.Schema.Types.ObjectId,
      ref:'item'
    },
    scientificName: {
      type: String,
      trim: true,
    },
    specialty: {
      type: String, 
      required: true,
      trim: true,
    },
    careInfo: {
      waterFrequency: { type: String, default: "Once a week" },
      sunlight: { type: String, default: "Indirect sunlight" },
      temperatureRange: { type: String, default: "18°C - 28°C" },
      humidityLevel: { type: String, default: "60% - 70%" },
      soilType: { type: String, default: "Well-draining potting mix" },
      fertilizer: { type: String, default: "Organic fertilizer every 30 days" },
      repottingFrequency: { type: String, default: "Every 1-2 years" },
      pestControlTips: { type: String, default: "Use neem oil spray weekly" },
      toxicity: {
        type: Boolean,
        default: false,
      },
    },
    growthTips: {
      type: String,
      default: "Rotate weekly for even growth. Avoid cold drafts.",
    },
    bloomSeason: {
      type: String,
      default: "Spring and summer",
    },
    origin: {
      type: String,
      default: "Unknown",
    },
    potRecommendation: {
     type:mongoose.Schema.Types.ObjectId,
     ref:"item"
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

const PlantDetailsModel = mongoose.model("PlantDetails ", plantDetailsSchema);

export default PlantDetailsModel;
