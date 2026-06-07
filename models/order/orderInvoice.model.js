import mongoose from "mongoose";

const orderInvoiceSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },

    invoiceNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    invoiceDate: {
      type: Date,
      default: Date.now,
    },

    billingDetails: {
      name: { type: String, required: true },
      email: { type: String },
      phone: { type: String },
      address: { type: String, required: true },
      city: { type: String },
      state: { type: String },
      postalCode: { type: String },
      country: { type: String, default: "India" },
    },

    shippingDetails: {
      name: { type: String },
      alternateNumber: String,
      phoneNumber: String,
      phone: { type: String },
      address: { type: String },
      city: { type: String },
      state: { type: String },
      postalCode: { type: String },
      country: { type: String, default: "India" },
    },

    paymentInfo: {
      method: { type: String, enum: ["Online", "COD"], required: true },
      status: {
        type: String,
        enum: ["paid", "pending", "refunded"],
        default: "paid",
      },
      transactionId: { type: String },
    },

    items: [
      {
        type: { type: String, required: true },
        name: { type: String, required: true },
        sku: { type: String },
        selectedSize: { type: String },
        selectedColor: { type: String },
        quantity: { type: Number, required: true },
        price: { type: Number, required: true },
        subtotal: { type: Number, required: true },
      },
    ],

    pricing: {
      subTotal: { type: Number, required: true },
      discount: { type: Number, default: 0 },
      tax: { type: Number, default: 0 },
      shippingFee: { type: Number, default: 0 },
      total: { type: Number, required: true },
    },

    shipment: {
      provider: { type: String },
      trackingId: { type: String },
      trackingUrl: { type: String },
      status: {
        type: String,
        enum: [
          "not_created",
          "pickup_pending",
          "in_transit",
          "delivered",
          "cancelled",
        ],
        default: "not_created",
      },
    },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "users" },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "users" },
  },
  { timestamps: true }
);

export default mongoose.model("orderinvoices", orderInvoiceSchema);
