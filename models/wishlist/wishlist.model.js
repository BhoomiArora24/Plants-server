import mongoose from "mongoose";

const wishlistSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },
    items: 
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          required: true,
        },
        productType: {
          type: String,
          enum: ["item", "plantWithPot"], // helps in population
          required: true,
        },
        addedAt: {
          type: Date,
          default: Date.now,
        },
      }
  },
  { timestamps: true }
);

const WishlistModel = mongoose.model("Wishlist", wishlistSchema);
export default WishlistModel;