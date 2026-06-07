import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },

    orderItems: [
      {
        type: {
          type: String,
          enum: ["item", "plant"],
          required: true,
          lowercase: true,
        },

        // For single product
        itemDetails: {
          item: { type: mongoose.Schema.Types.ObjectId, ref: "item" },
          selectedSize: {
            type: String,
            enum: ["Small", "Medium", "Large"],
          },
          selectedColor: {
            type: String,
          },
        },
        // For combo (Plant + Pot)
        comboDetails: {
          plant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Plant",
          },
          pot: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "item",
          },
          selectedSize: {
            type: String,
            enum: ["Small", "Medium", "Large"],
          },
          selectedColor: {
            type: String,
          },
        },

        quantity: {
          type: Number,
          required: true,
          default: 1,
        },
        price: {
          type: Number,
          required: true,
        },
      },
    ],
    shippingAddress: {
      addressType: String,
      alternateNumber: String,
      city: String,
      fullName: String,
      landmark: String,
      phoneNumber: String,
      postalCode: Number,
      state: String,
      street: String,
    },
    paymentMethod: {
      type: String,
      enum: ["COD", "Online"],
      required: true,
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },

    totalPrice: {
      type: Number,
      required: true,
    },

    logisticProvider: {
      type: String,
      default: "DelhiveryOne",
    },

    trackingId: String,

    trackingUrl: String,

    shipmentStatus: {
      type: String,
      default: "processing",
    },

    deliveredAt: Date,

    transactionId: String,

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Order", orderSchema); 