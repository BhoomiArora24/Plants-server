import mongoose from "mongoose";

const cartSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
      index: true,
    },

    plantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Plant", 
    },

    itemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "item",
    },

    potId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "item",
    },

    size: {
      type: String,
      trim: true,
    },

    color: {
      type: String,
      trim: true,
    },
    
    quantity: {
      type: Number,
      default: 1,
      min: 1,
    },

    sellingPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    productType: {
      type: String,
      enum: ["item", "plantWithPot"],
      required: true,
    },
  },
  { timestamps: true }
);


cartSchema.pre("save", function (next) {
  if (this.quantity && this.sellingPrice) {
    this.totalPrice = this.quantity * this.sellingPrice;
  }
  next();
});

cartSchema.index(
  { userId: 1, itemId: 1, plantId: 1, potId: 1, size: 1, color: 1 },
  { unique: true, sparse: true }
);

const CartModel = mongoose.model("Cart", cartSchema);
export default CartModel;
