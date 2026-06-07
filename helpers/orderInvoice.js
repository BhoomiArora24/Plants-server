import orderInvoiceModel from "../models/order/orderInvoice.model.js";
import Order from "../models/order/order.model.js";
import itemModel from "../models/product/item.product.js";
import plantModel from "../models/product/plant.product.js";
import { BadRequestError } from "../utils/customError.js";

export const generateOrderInvoice = async (orderDataOrId) => {
  try {
    if (!orderDataOrId) throw new BadRequestError("Order data missing");

    const id = orderDataOrId._id || orderDataOrId;

    //  Fetch Order with user
    const order = await Order.findById(id).populate("user", "name email phone");
    if (!order) throw new BadRequestError("Order not found");

    //  Populate each order item correctly based on type
    for (let item of order.orderItems) {
      if (item.type === "item") {
        item.itemDetails.item = await itemModel.findById(item.itemDetails.item);
      }

      if (item.type === "plant") {
        // load plant
        item.comboDetails.plant = await plantModel
          .findById(item.comboDetails.plant)
          .populate("plantId");

        // load pot if present
        if (item.comboDetails.pot) {
          item.comboDetails.pot = await itemModel.findById(
            item.comboDetails.pot
          );
        }
      }
    }

    // Generate invoice number
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const count = await orderInvoiceModel.countDocuments();
    const invoiceNumber = `INV-${datePart}-${String(count + 1).padStart(
      4,
      "0"
    )}`;

    //  Calculate pricing
    const subTotal = order.orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const discount = 0;
    const tax = Number((subTotal * 0.05).toFixed(2)); // GST 5%
    const shippingFee = 0;
    const total = subTotal + tax - discount + shippingFee;

    // Billing / Shipping
    const ship = order.shippingAddress;

    const billingDetails = {
      name: order.shippingAddress.fullName,
      email: order.user?.email,
      phone: order.shippingAddress.phoneNumber,
      address: ship.street,
      city: ship.city,
      state: ship.state,
      postalCode: ship.postalCode,
      country: "India",
      alternateNumber:order.shippingAddress.alternateNumber
    };

    const shippingDetails = billingDetails;

    //  Map Items to invoice format
    const items = order.orderItems.map((item) => {
      if (item.type === "item") {
        return {
          type: "item",
          name: item.itemDetails.item?.name || "Unknown Item",
          sku: item.itemDetails.item?._id || "-", // no SKU field exists
          selectedSize: item.itemDetails.selectedSize,
          selectedColor: item.itemDetails.selectedColor,
          quantity: item.quantity,
          price: item.price,
          subtotal: item.price * item.quantity,
        };
      }

      if (item.type === "plant") {
        const plantName =
          item.comboDetails.plant?.plantId?.name || "Plant Not Found";
        const potName = item.comboDetails.pot?.name || "Pot";

        return {
          type: "plant+pot combo",
          name: `${plantName} + ${potName}`,
          sku: item.comboDetails.pot?._id || "-",
          selectedSize: item.comboDetails.selectedSize,
          selectedColor: item.comboDetails.selectedColor,
          quantity: item.quantity,
          price: item.price,
          subtotal: item.price * item.quantity,
        };
      }

      return null;
    });

    // Save invoice
    const invoice = await orderInvoiceModel.create({
      order: order._id,
      user: order.user?._id,
      invoiceNumber,
      billingDetails,
      shippingDetails,
      paymentInfo: {
        method: order.paymentMethod,
        status: order.paymentStatus,
        transactionId: order.transactionId,
      },
      items,
      pricing: {
        subTotal,
        discount,
        tax,
        shippingFee,
        total,
      },
      shipment: {
        provider: order.logisticProvider,
        trackingId: order.trackingId,
        trackingUrl: order.trackingUrl,
        status: order.shipmentStatus,
      },
      createdBy: order.user?._id,
    });

    return invoice;
  } catch (error) {
    console.error("Invoice generation error:", error);
    throw error;
  }
};
