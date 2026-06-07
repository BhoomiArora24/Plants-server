import mongoose from 'mongoose'

const videoSectionSchema = new mongoose.Schema(
  {
    header: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    videos: {
      type:[String],
      required:true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "employe"
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "employe"
    },
  },
  { timestamps: true }
);

export default mongoose.model("VideoSection", videoSectionSchema);
