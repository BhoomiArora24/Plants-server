import mongoose from "mongoose";

const sectionSchema = new mongoose.Schema(
  {
    subTitle: {
      type: String,
      required: true,
      trim: true,
    },
    subDescription: {
      type: String,
      required: true,
    },
    recommendedProducts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "item", // Reference your Product model
      },
    ]
  },
  { _id: false }
);

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    mainCategory: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    bannerImage: {
      type: String,
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
    tableOfContents: [
      {
        type: String, // Example: ["How Can You Save...", "Cut Yellow Leaves", ...]
      },
    ],
    sections: [sectionSchema],

    overallRecommendations: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "item",
      },
    ],

    browseOtherTopics: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "blogs", 
      }
    ],

    tags: [
      {
        type: String,
        trim: true,
      },
    ],

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "employe",
    },
  },
  { timestamps: true }
);

blogSchema.pre("save", function (next) {
  if (!this.slug && this.title) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }
  next();
});

const Blog = mongoose.model("blogs", blogSchema);
export default Blog;
