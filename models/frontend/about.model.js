import mongoose from "mongoose";

const aboutSchema = mongoose.Schema(
  {
    header: {
      type: String,
      required: true,
    },
    headerImg: {
      type: String,
      required: true,
    },
    ourStory: {
      type: [String],
      required: true,
    },
    category: [
      {
        name: {
          type: String,
        },
        categoryImg: {
          type: String,
        },
      },
    ],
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

const aboutModel= mongoose.model('about',aboutSchema);
export default aboutModel;
