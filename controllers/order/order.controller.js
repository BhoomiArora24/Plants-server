import mongoose from "mongoose";
import Order from "../../models/order/order.model.js";
import itemModel from "../../models/product/item.product.js";
import plantModel from "../../models/product/plant.product.js";
import {
  BadRequestError,
  NotFoundError,
  ConflictError,
} from "../../utils/customError.js";
import cancelOrderModel from "../../models/order/cancelOrder.js";
import orderModel from "../../models/order/order.model.js";
import { generateOrderInvoice } from "../../helpers/orderInvoice.js";
import { enrichOrderItems } from "../../helpers/order.helper.js";
import { sendOrderPlacedNotification } from "../../services/notificationService.js";
import PDFDocument from "pdfkit";
import dayjs from "dayjs";
import {
  cancelDelhiveryShipment,
  createDelhiveryOrder,
} from "../../services/delhiveryOne.js";
import { calculateShipmentMetrics } from "../../utils/calculateOrder.js";

export const createOrder = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const userId = req?.user?._id || req?.user?.id;
    const {
      orderItems = [],
      shippingAddress,
      paymentMethod,
      paymentStatus,
      totalPrice,
      logisticProvider,
      transactionId,
    } = req.body ?? {};

    if (!orderItems.length)
      throw new BadRequestError("Order items are required.");
    if (!shippingAddress)
      throw new BadRequestError("Shipping address is required.");

    let calculatedTotal = 0;
    const validatedItems = [];
    for (const item of orderItems) {
      if (!item?.type || !item?.quantity || !item?.price)
        throw new BadRequestError("Invalid order item details provided.");

      let foundItem = null;
      // -------------------- CASE 1: STANDALONE ITEM --------------------
      if (item.type === "item") {
        const { itemDetails } = item;
        const { item: itemId, selectedSize, selectedColor } = itemDetails ?? {};

        foundItem = await itemModel.findById(itemId).session(session);
        if (!foundItem) throw new NotFoundError("Item not found.");

        // Case A: Item has variants
        if (foundItem.variants?.length > 0) {
          let variant = selectedSize
            ? foundItem.variants.find(
                (v) => v.label?.toLowerCase() === selectedSize?.toLowerCase()
              )
            : foundItem.variants[0];

          if (!variant)
            throw new ConflictError(
              `Size '${selectedSize ?? "default"}' not available for '${
                foundItem.name
              }'.`
            );

          if (variant.availableColors?.length > 0) {
            if (!selectedColor)
              throw new ConflictError(
                `Color selection required for '${foundItem.name}'.`
              );

            const colorEntry = variant.availableColors.find(
              (c) => c.color?.toLowerCase() === selectedColor?.toLowerCase()
            );

            if (!colorEntry)
              throw new ConflictError(
                `Color '${selectedColor}' not found for '${foundItem.name}'.`
              );

            if (colorEntry.stock < item.quantity)
              throw new ConflictError(
                `Insufficient stock for '${foundItem.name}' (${selectedColor}).`
              );

            colorEntry.stock -= item.quantity;
          } else {
            if (variant.stock < item.quantity)
              throw new ConflictError(
                `Insufficient stock for '${foundItem.name}' (${variant.label}).`
              );
            variant.stock -= item.quantity;
          }

          foundItem.stock = foundItem.variants.reduce(
            (total, v) =>
              total +
              (v.availableColors?.length
                ? v.availableColors.reduce((sum, c) => sum + (c.stock ?? 0), 0)
                : v.stock ?? 0),
            0
          );

          await foundItem.save({ session });

          validatedItems.push({
            type: "item",
            quantity: item.quantity,
            price: item.price,
            itemDetails: {
              item: itemId,
              selectedSize: selectedSize ?? variant.label ?? null,
              selectedColor: selectedColor ?? null,
            },
          });
        }

        //  Case B: Item without variants
        else {
          if (foundItem.stock < item.quantity)
            throw new ConflictError(`'${foundItem.name}' is out of stock.`);

          foundItem.stock -= item.quantity;
          await foundItem.save({ session });

          validatedItems.push({
            type: "item",
            quantity: item.quantity,
            price: item.price,
            itemDetails: { item: itemId },
          });
        }

        calculatedTotal += item.price * item.quantity;
      }

      // CASE 2: PLANT + POT COMBO
      else if (item.type === "plant") {
        const { comboDetails } = item ?? {};
        const { plant, pot, selectedSize, selectedColor } = comboDetails ?? {};

        if (!plant || !pot)
          throw new BadRequestError("Plant and pot IDs are required.");

        const plantCombo = await plantModel.findById(plant).session(session);
        if (!plantCombo) throw new NotFoundError("Plant combo not found.");

        //  STEP 1: Deduct stock for real plant (inside item model)
        const mainPlant = await itemModel
          .findById(plantCombo.plantId)
          .session(session);
        if (!mainPlant)
          throw new NotFoundError("Actual plant not found in items.");

        if (mainPlant.stock < item.quantity)
          throw new ConflictError(`'${mainPlant.name}' is out of stock.`);

        mainPlant.stock -= item.quantity;
        await mainPlant.save({ session });

        //  STEP 2: Validate pot exists in plantCombo for selected size
        const plantPotEntry = plantCombo.availableSizes
          .find((s) => s.size.toLowerCase() === selectedSize?.toLowerCase())
          ?.potsList.find((p) => p.potId.toString() === pot);

        if (!plantPotEntry) {
          throw new ConflictError(
            `Selected pot is not available for this plant with size '${selectedSize}'.`
          );
        }

        if (
          plantPotEntry.availableColors?.length > 0 &&
          !plantPotEntry.availableColors.some(
            (c) => c.color.toLowerCase() === selectedColor?.toLowerCase()
          )
        ) {
          throw new ConflictError(
            `Selected color '${selectedColor}' is not available for this pot in the plant combo.`
          );
        }

        // STEP 3: Deduct stock for pot from itemModel
        const potItem = await itemModel.findById(pot).session(session);
        if (!potItem) throw new NotFoundError("Pot not found.");

        if (potItem.variants?.length > 0) {
          let variant = selectedSize
            ? potItem.variants.find(
                (v) => v.label?.toLowerCase() === selectedSize?.toLowerCase()
              )
            : potItem.variants[0];

          if (!variant)
            throw new ConflictError(
              `Size '${selectedSize ?? "default"}' not available for '${
                potItem.name
              }'.`
            );

          if (variant.availableColors?.length > 0) {
            const colorEntry = variant.availableColors.find(
              (c) => c.color?.toLowerCase() === selectedColor?.toLowerCase()
            );
            colorEntry.stock -= item.quantity;
          } else {
            variant.stock -= item.quantity;
          }

          potItem.stock = potItem.variants.reduce(
            (total, v) =>
              total +
              (v.availableColors?.length
                ? v.availableColors.reduce((sum, c) => sum + (c.stock ?? 0), 0)
                : v.stock ?? 0),
            0
          );
        } else {
          potItem.stock -= item.quantity;
        }

        await potItem.save({ session });

        validatedItems.push({
          type: "plant",
          quantity: item.quantity,
          price: item.price,
          comboDetails: {
            plant,
            pot,
            selectedSize: selectedSize ?? null,
            selectedColor: selectedColor ?? null,
          },
        });

        calculatedTotal += item.price * item.quantity;
      }

      //  INVALID TYPE
      else {
        throw new BadRequestError(`Unsupported product type: ${item.type}`);
      }
    }

    const newOrder = new Order({
      user: userId,
      orderItems: validatedItems,
      shippingAddress,
      paymentMethod,
      paymentStatus,
      totalPrice,
      logisticProvider: logisticProvider || "DelhiveryOne",
      transactionId,
      shipmentStatus: "not_created",
      createdBy: userId,
    });

    await newOrder.save({ session });

    await session.commitTransaction();
    session.endSession();

    /* ---------------- SIDE EFFECTS (NON-BLOCKING) ---------------- */

    // Invoice + notification (fire & forget)
    generateOrderInvoice(newOrder.toObject())
      .then((invoice) => sendOrderPlacedNotification(userId, invoice))
      .catch((err) =>
        console.error("Invoice/notification failed:", err.message)
      );

    // Courier booking (isolated, safe)
    (async () => {
      try {
        const shipmentMetrics = await calculateShipmentMetrics(newOrder);
        const delhiveryRes = await createDelhiveryOrder(
          newOrder,
          shipmentMetrics
        );

        if (delhiveryRes?.success && delhiveryRes?.waybill) {
          const updatedOrder = await Order.findByIdAndUpdate(
            newOrder._id,
            {
              trackingId: delhiveryRes.waybill,
              trackingUrl: delhiveryRes.trackingUrl,
              shipmentStatus: "pickup_pending",
            },
            { new: true }
          );

          console.log("UPDATED ORDER:", updatedOrder);
        }
      } catch (err) {
        console.error("Delhivery booking failed:", err.message);
      }
    })();

    return res.status(201).json({
      success: true,
      message: "Order created successfully.",
      order: newOrder,
    });
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    session.endSession();
    next(error);
  }
};

// export const createOrder = async (req, res, next) => {
//   const session = await mongoose.startSession();
//   session.startTransaction();

//   try {
//     const user = req?.user?._id || req?.user?.id;

//     const {
//       orderItems = [],
//       shippingAddress,
//       paymentMethod,
//       paymentStatus,
//       totalPrice,
//       logisticProvider,
//       transactionId,
//     } = req.body ?? {};

//     if (!orderItems.length)
//       throw new BadRequestError("Order items are required.");
//     if (!shippingAddress)
//       throw new BadRequestError("Shipping address is required.");

//     let calculatedTotal = 0;
//     const validatedItems = [];

//     /* ---------------- STOCK & PRICE VALIDATION (UNCHANGED) ---------------- */
//     for (const item of orderItems) {
//       if (!item?.type || !item?.quantity || !item?.price)
//         throw new BadRequestError("Invalid order item details provided.");

//       let foundItem = null;
//       // -------------------- CASE 1: STANDALONE ITEM --------------------
//       if (item.type === "item") {
//         const { itemDetails } = item;
//         const { item: itemId, selectedSize, selectedColor } = itemDetails ?? {};

//         foundItem = await itemModel.findById(itemId).session(session);
//         if (!foundItem) throw new NotFoundError("Item not found.");

//         // Case A: Item has variants
//         if (foundItem.variants?.length > 0) {
//           let variant = selectedSize
//             ? foundItem.variants.find(
//                 (v) => v.label?.toLowerCase() === selectedSize?.toLowerCase()
//               )
//             : foundItem.variants[0];

//           if (!variant)
//             throw new ConflictError(
//               `Size '${selectedSize ?? "default"}' not available for '${
//                 foundItem.name
//               }'.`
//             );

//           if (variant.availableColors?.length > 0) {
//             if (!selectedColor)
//               throw new ConflictError(
//                 `Color selection required for '${foundItem.name}'.`
//               );

//             const colorEntry = variant.availableColors.find(
//               (c) => c.color?.toLowerCase() === selectedColor?.toLowerCase()
//             );

//             if (!colorEntry)
//               throw new ConflictError(
//                 `Color '${selectedColor}' not found for '${foundItem.name}'.`
//               );

//             if (colorEntry.stock < item.quantity)
//               throw new ConflictError(
//                 `Insufficient stock for '${foundItem.name}' (${selectedColor}).`
//               );

//             colorEntry.stock -= item.quantity;
//           } else {
//             if (variant.stock < item.quantity)
//               throw new ConflictError(
//                 `Insufficient stock for '${foundItem.name}' (${variant.label}).`
//               );
//             variant.stock -= item.quantity;
//           }

//           foundItem.stock = foundItem.variants.reduce(
//             (total, v) =>
//               total +
//               (v.availableColors?.length
//                 ? v.availableColors.reduce((sum, c) => sum + (c.stock ?? 0), 0)
//                 : v.stock ?? 0),
//             0
//           );

//           await foundItem.save({ session });

//           validatedItems.push({
//             type: "item",
//             quantity: item.quantity,
//             price: item.price,
//             itemDetails: {
//               item: itemId,
//               selectedSize: selectedSize ?? variant.label ?? null,
//               selectedColor: selectedColor ?? null,
//             },
//           });
//         }

//         //  Case B: Item without variants
//         else {
//           if (foundItem.stock < item.quantity)
//             throw new ConflictError(`'${foundItem.name}' is out of stock.`);

//           foundItem.stock -= item.quantity;
//           await foundItem.save({ session });

//           validatedItems.push({
//             type: "item",
//             quantity: item.quantity,
//             price: item.price,
//             itemDetails: { item: itemId },
//           });
//         }

//         calculatedTotal += item.price * item.quantity;
//       }

//       // CASE 2: PLANT + POT COMBO
//       else if (item.type === "plant") {
//         const { comboDetails } = item ?? {};
//         const { plant, pot, selectedSize, selectedColor } = comboDetails ?? {};

//         if (!plant || !pot)
//           throw new BadRequestError("Plant and pot IDs are required.");

//         const plantCombo = await plantModel.findById(plant).session(session);
//         if (!plantCombo) throw new NotFoundError("Plant combo not found.");

//         //  STEP 1: Deduct stock for real plant (inside item model)
//         const mainPlant = await itemModel
//           .findById(plantCombo.plantId)
//           .session(session);
//         if (!mainPlant)
//           throw new NotFoundError("Actual plant not found in items.");

//         if (mainPlant.stock < item.quantity)
//           throw new ConflictError(`'${mainPlant.name}' is out of stock.`);

//         mainPlant.stock -= item.quantity;
//         await mainPlant.save({ session });

//         //  STEP 2: Validate pot exists in plantCombo for selected size
//         const plantPotEntry = plantCombo.availableSizes
//           .find((s) => s.size.toLowerCase() === selectedSize?.toLowerCase())
//           ?.potsList.find((p) => p.potId.toString() === pot);

//         if (!plantPotEntry) {
//           throw new ConflictError(
//             `Selected pot is not available for this plant with size '${selectedSize}'.`
//           );
//         }

//         if (
//           plantPotEntry.availableColors?.length > 0 &&
//           !plantPotEntry.availableColors.some(
//             (c) => c.color.toLowerCase() === selectedColor?.toLowerCase()
//           )
//         ) {
//           throw new ConflictError(
//             `Selected color '${selectedColor}' is not available for this pot in the plant combo.`
//           );
//         }

//         // STEP 3: Deduct stock for pot from itemModel
//         const potItem = await itemModel.findById(pot).session(session);
//         if (!potItem) throw new NotFoundError("Pot not found.");

//         if (potItem.variants?.length > 0) {
//           let variant = selectedSize
//             ? potItem.variants.find(
//                 (v) => v.label?.toLowerCase() === selectedSize?.toLowerCase()
//               )
//             : potItem.variants[0];

//           if (!variant)
//             throw new ConflictError(
//               `Size '${selectedSize ?? "default"}' not available for '${
//                 potItem.name
//               }'.`
//             );

//           if (variant.availableColors?.length > 0) {
//             const colorEntry = variant.availableColors.find(
//               (c) => c.color?.toLowerCase() === selectedColor?.toLowerCase()
//             );
//             colorEntry.stock -= item.quantity;
//           } else {
//             variant.stock -= item.quantity;
//           }

//           potItem.stock = potItem.variants.reduce(
//             (total, v) =>
//               total +
//               (v.availableColors?.length
//                 ? v.availableColors.reduce((sum, c) => sum + (c.stock ?? 0), 0)
//                 : v.stock ?? 0),
//             0
//           );
//         } else {
//           potItem.stock -= item.quantity;
//         }

//         await potItem.save({ session });

//         validatedItems.push({
//           type: "plant",
//           quantity: item.quantity,
//           price: item.price,
//           comboDetails: {
//             plant,
//             pot,
//             selectedSize: selectedSize ?? null,
//             selectedColor: selectedColor ?? null,
//           },
//         });

//         calculatedTotal += item.price * item.quantity;
//       }

//       //  INVALID TYPE
//       else {
//         throw new BadRequestError(`Unsupported product type: ${item.type}`);
//       }
//     }

//     if (Math.abs(calculatedTotal - totalPrice) > 0.1)
//       throw new ConflictError("Price mismatch detected.");

//     /* ---------------- CREATE ORDER ---------------- */
//     const newOrder = new Order({
//       user,
//       orderItems: validatedItems,
//       shippingAddress,
//       paymentMethod,
//       paymentStatus,
//       totalPrice: calculatedTotal,
//       logisticProvider: logisticProvider || "DelhiveryOne",
//       transactionId,
//       createdBy: user,
//     });

//     await newOrder.save({ session });
//     const orderData = newOrder.toObject();

//     await session.commitTransaction();
//     session.endSession();
//     console.log("hello")

//     const invoice = await generateOrderInvoice(orderData);
//     await sendOrderPlacedNotification(user, invoice);

//     try {
//       const shipmentMetrics = await calculateShipmentMetrics(newOrder);
//       console.log(shipmentMetrics)

//       const delhiveryResponse = await createDelhiveryOrder(
//         newOrder,
//         shipmentMetrics
//       );
//       console.log("delhiveryResponse : ",delhiveryResponse)

//      const data= await Order.findByIdAndUpdate(newOrder._id, {
//         trackingId: delhiveryResponse.waybill,
//         trackingUrl: delhiveryResponse.trackingUrl,
//         shipmentStatus: delhiveryResponse.shipmentStatus || "shipped",
//       });
//       console.log("data : ",data)

//     } catch (logisticError) {
//       console.error("Delhivery failed:", logisticError.message);
//     }

//     return res.status(201).json({
//       success: true,
//       message: "Order created successfully.",
//       order: newOrder,
//     });
//   } catch (error) {
//     if (session.inTransaction()) {
//       await session.abortTransaction();
//     }
//     session.endSession();
//     next(error);
//   }
// };

export const orderPickedInStore = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const orderId = req?.params?.orderId;
    const userId = req?.user?._id || req?.user?.id;

    const order = await Order.findById(orderId).session(session);
    if (!order) throw new NotFoundError("Order not found");

    // Check authorization
    if (!req.user?.isAdmin && order.user.toString() !== userId.toString()) {
      throw new ConflictError("You are not authorized to cancel this order");
    }

    // Only allow cancellation before shipping/delivery
    if (!["processing", "booked"].includes(order.shipmentStatus)) {
      throw new ConflictError(
        "Cannot cancel — order already shipped, delivered, or cancelled."
      );
    }

    // Restore Stock Based on Item Type
    for (const orderItem of order.orderItems) {
      try {
        const { type, itemDetails, comboDetails, quantity } = orderItem;

        //  PLANT TYPE
        if (type === "plant") {
          const plant = await plantModel
            .findById(itemDetails?.plant || comboDetails?.plant)
            .session(session);

          if (plant) {
            const { selectedSize, selectedColor, pot } = comboDetails || {};

            // Restore variant stock
            const variant = plant.availableSizes?.find(
              (v) => v.size?.toLowerCase() === selectedSize?.toLowerCase()
            );
            if (variant) {
              variant.stock = (variant.stock ?? 0) + (quantity ?? 0);
              await plant.save({ session });
            }

            // Restore pot stock if combo
            if (pot) {
              const potDoc = await itemModel.findById(pot).session(session);
              if (potDoc) {
                potDoc.stock = (potDoc.stock ?? 0) + (quantity ?? 0);
                await potDoc.save({ session });
              }
            }
          }
        }

        //  POT TYPE
        else if (type === "pot") {
          const pot = await itemModel
            .findById(itemDetails?.item)
            .session(session);
          if (pot) {
            pot.stock = (pot.stock ?? 0) + (quantity ?? 0);
            await pot.save({ session });
          }
        }

        // COMBO TYPE (plant + pot)
        else if (type === "combo") {
          const { plant, pot, selectedSize, selectedColor } =
            comboDetails || {};

          const plantDoc = await plantModel.findById(plant).session(session);
          if (plantDoc) {
            const variant = plantDoc.availableSizes?.find(
              (v) => v.size?.toLowerCase() === selectedSize?.toLowerCase()
            );
            if (variant) {
              variant.stock = (variant.stock ?? 0) + (quantity ?? 0);
              await plantDoc.save({ session });
            }
          }

          const potDoc = await itemModel.findById(pot).session(session);
          if (potDoc) {
            potDoc.stock = (potDoc.stock ?? 0) + (quantity ?? 0);
            await potDoc.save({ session });
          }
        }

        //  GENERIC ITEM TYPE
        else if (type === "item") {
          const product = await itemModel
            .findById(itemDetails?.item)
            .session(session);
          if (product) {
            product.stock = (product.stock ?? 0) + (quantity ?? 0);
            await product.save({ session });
          }
        }
      } catch (err) {
        console.warn(
          `Stock restore failed for order item in ${orderId}:`,
          err.message
        );
      }
    }

    // Update Order Status

    order.shipmentStatus = "inStore";
    order.updatedBy = userId;
    await order.save({ session });

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({
      success: true,
      message: "Order cancelled and stock restored successfully.",
      order,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};

export const getOrdersByUser = async (req, res, next) => {
  try {
    const userId = req?.params?.id || req?.user?._id || req?.user?.id;

    // Pagination setup
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, parseInt(req.query.limit, 10) || 10);
    const skip = (page - 1) * limit;

    // Fetch paginated orders
    const orders = await Order.find({ user: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate({
        path: "orderItems.itemDetails.item",
        model: itemModel,
      })
      .populate({
        path: "orderItems.comboDetails.plant",
        model: plantModel,
      })
      .populate({
        path: "orderItems.comboDetails.pot",
        model: itemModel,
      })
      .lean();

    // Clean and format response
    const formattedOrders = orders.map((order) => ({
      _id: order._id,
      user: order.user,
      totalPrice: order.totalPrice,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      shipmentStatus: order.shipmentStatus,
      createdAt: order.createdAt,
      shippingAddress: order.shippingAddress,
      orderItems: order.orderItems.map((item) => {
        if (item.type === "item" && item.itemDetails?.item) {
          return {
            type: "item",
            quantity: item.quantity,
            price: item.price,
            details: item.itemDetails.item,
            selectedSize: item.itemDetails.selectedSize,
            selectedColor: item.itemDetails.selectedColor,
          };
        } else if (
          item.type === "plant" &&
          item.comboDetails?.plant &&
          item.comboDetails?.pot
        ) {
          return {
            type: "plant",
            quantity: item.quantity,
            price: item.price,
            details: {
              plant: item.comboDetails.plant,
              pot: item.comboDetails.pot,
            },
            selectedSize: item.comboDetails.selectedSize,
            selectedColor: item.comboDetails.selectedColor,
          };
        } else {
          return item;
        }
      }),
    }));

    const totalOrders = await Order.countDocuments({ user: userId });

    return res.status(200).json({
      success: true,
      message: "Orders fetched successfully",
      pagination: {
        totalOrders,
        currentPage: page,
        totalPages: Math.ceil(totalOrders / limit),
      },
      orders: formattedOrders,
    });
  } catch (error) {
    next(error);
  }
};

// -------------------- GET ORDER BY ID --------------------

export const getOrderById = async (req, res, next) => {
  try {
    const { orderId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      throw new BadRequestError("Invalid order ID");
    }

    // Fetch order with deep population
    const order = await Order.findById(orderId)
      .populate({
        path: "user",
        select: "name email image",
      })
      .populate({
        path: "orderItems.itemDetails.item",
        model: itemModel,
      })
      .populate({
        path: "orderItems.comboDetails.plant",
        model: plantModel,
      })
      .populate({
        path: "orderItems.comboDetails.pot",
        model: itemModel,
      })
      .lean();

    if (!order) {
      throw new NotFoundError("Order not found");
    }

    // Handle case: productDetails are embedded (not ObjectIds)
    const populatedOrder = await enrichOrderItems(order);

    return res.status(200).json({
      success: true,
      message: "Order fetched successfully",
      order: populatedOrder,
    });
  } catch (error) {
    next(error);
  }
};

// -------------------- GET ALL ORDERS --------------------

export const getAllOrders = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;
    const { status, search } = req.query;

    const filter = {};
    if (status) filter.status = status;

    if (search) {
      filter.$or = [
        { _id: mongoose.Types.ObjectId.isValid(search) ? search : null },
        { "user.email": { $regex: search, $options: "i" } },
      ].filter(Boolean);
    }

    const orders = await Order.find(filter)
      .populate({
        path: "user",
        select: "name email image",
      })
      .populate({
        path: "orderItems.itemDetails.item",
        model: itemModel,
      })
      .populate({
        path: "orderItems.comboDetails.plant",
        model: plantModel,
      })
      .populate({
        path: "orderItems.comboDetails.pot",
        model: itemModel,
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const totalOrders = await Order.countDocuments(filter);

    // Enrich embedded product data
    const enrichedOrders = await Promise.all(orders.map(enrichOrderItems));

    return res.status(200).json({
      success: true,
      message: "Orders fetched successfully",
      pagination: {
        totalOrders,
        currentPage: page,
        totalPages: Math.ceil(totalOrders / limit),
        hasNextPage: page * limit < totalOrders,
      },
      orders: enrichedOrders,
    });
  } catch (error) {
    next(error);
  }
};

export const packegStatus = async (req, res, next) => {
  try {
    const orderId = req?.params?.id;
    const data = await orderModel.findByIdAndUpdate(orderId, {
      shipmentStatus: "packing",
    });
    if (!data) {
      throw new NotFoundError("Thier is no with this ID");
    }
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const cancelReviewOrder = async (req, res, next) => {
  try {
    const orderId = req.params.orderId;
    const userId = req.user?.id || req.user?._id;
    const { cancelReason } = req?.body || {};
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.shipmentStatus === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Order already cancelled",
      });
    }

    const cancelData = await cancelOrderModel.create({
      orderId,
      userId,
      cancelReason,
    });

    let delhiveryResponse = null;

    if (order.trackingId) {
      try {
        delhiveryResponse = await cancelDelhiveryShipment(order.trackingId);
      } catch (err) {
        console.error(
          "Delhivery cancellation failed:",
          err?.response?.data || err.message
        );
      }
    }

    order.shipmentStatus = "cancelled";
    order.orderStatus = "cancelled";
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      cancelData,
      delhiveryResponse,
    });
  } catch (error) {
    next(error);
  }
};

export const filterOrderByStatus = async (req, res, next) => {
  try {
    const { status } = req?.params || {};
    if (!status) {
      throw new BadRequestError("Status is required");
    }
    console.log("hello", status);

    const order = await Order.find({
      shipmentStatus: status,
    })
      .populate({
        path: "user",
        select: "name email image",
      })
      .populate({
        path: "orderItems.itemDetails.item",
        model: itemModel,
      })
      .populate({
        path: "orderItems.comboDetails.plant",
        model: plantModel,
      })
      .populate({
        path: "orderItems.comboDetails.pot",
        model: itemModel,
      })
      .sort({ createdAt: -1 });

    console.log(order);

    res
      .status(200)
      .json({ success: true, message: "Successfull", data: order });
  } catch (error) {
    next(error);
  }
};

export const generateOrdersPdf = async (req, res, next) => {
  try {
    const { limit = 20, startDate, endDate } = req?.query;

    const filter = {};

    if (startDate || endDate) {
      filter.createdAt = {};

      if (startDate && endDate) {
        // Both dates: range from start to end of endDate
        filter.createdAt.$gte = new Date(startDate);
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      } else if (startDate) {
        // Only startDate: orders on that specific day
        const start = new Date(startDate);
        const end = new Date(startDate);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$gte = start;
        filter.createdAt.$lte = end;
      } else if (endDate) {
        // Only endDate: all orders up to end of that day
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }

    const orders = await Order.find(filter)
      .populate({ path: "user", select: "name email" })
      .populate({ path: "orderItems.itemDetails.item", model: itemModel })
      .populate({ path: "orderItems.comboDetails.plant", model: plantModel })
      .populate({ path: "orderItems.comboDetails.pot", model: itemModel })
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .lean();

    const doc = new PDFDocument({ margin: 40, size: "A4" });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=orders-report.pdf"
    );

    doc.pipe(res);

    // Title with background
    doc.rect(40, 40, 515, 35).fill("#4A5568");
    doc.fontSize(20).fillColor("white").text("Orders Report", 40, 50, {
      align: "center",
      width: 515,
    });
    doc.fillColor("black");
    doc.moveDown(2);

    // Summary box
    const summaryY = doc.y;
    doc.rect(40, summaryY, 515, 45).lineWidth(1).stroke("#E2E8F0");

    doc.fontSize(10).fillColor("#2D3748");

    let dateRangeText;
    if (startDate && endDate) {
      dateRangeText = `${startDate} to ${endDate}`;
    } else if (startDate) {
      dateRangeText = `${startDate} (Single Day)`;
    } else if (endDate) {
      dateRangeText = `Up to ${endDate}`;
    } else {
      dateRangeText = "All Time";
    }

    doc.text(`Date Range: ${dateRangeText}`, 50, summaryY + 10);
    doc.text(`Total Orders: ${orders.length}`, 50, summaryY + 25);

    const totalRevenue = orders.reduce((sum, o) => sum + o.totalPrice, 0);
    doc.text(`Total Revenue: ₹${totalRevenue.toFixed(2)}`, 300, summaryY + 10);
    doc.text(
      `Report Generated: ${dayjs().format("DD MMM YYYY, hh:mm A")}`,
      300,
      summaryY + 25
    );

    doc.fillColor("black");
    doc.moveDown(3);

    if (!orders.length) {
      doc
        .fontSize(14)
        .fillColor("#718096")
        .text("No orders found for the selected criteria.", {
          align: "center",
        });
      doc.end();
      return;
    }

    const columnX = {
      index: 45,
      orderId: 70,
      date: 140,
      customer: 210,
      email: 280,
      payment: 360,
      status: 420,
      total: 490,
    };

    let y = doc.y;
    const headerHeight = 25;
    const rowHeight = 20;

    // Table Header with background
    doc.rect(40, y, 515, headerHeight).fill("#F7FAFC");
    doc.font("Helvetica-Bold").fontSize(9).fillColor("#2D3748");

    const headerY = y + 8;
    doc.text("#", columnX.index, headerY);
    doc.text("Order ID", columnX.orderId, headerY);
    doc.text("Date", columnX.date, headerY);
    doc.text("Customer", columnX.customer, headerY);
    doc.text("Email", columnX.email, headerY);
    doc.text("Payment", columnX.payment, headerY);
    doc.text("Status", columnX.status, headerY);
    doc.text("Total", columnX.total, headerY);

    y += headerHeight;

    // Separator line
    doc.moveTo(40, y).lineTo(555, y).lineWidth(1.5).stroke("#CBD5E0");
    y += 10;

    doc.font("Helvetica").fontSize(8.5).fillColor("black");

    orders.forEach((order, i) => {
      if (y > 740) {
        doc.addPage();
        y = 50;
      }

      // Alternating row background
      if (i % 2 === 0) {
        doc.rect(40, y - 3, 515, rowHeight + 8).fill("#FAFAFA");
      }

      // Order row
      doc.fillColor("black");
      doc.text(i + 1, columnX.index, y);
      doc
        .fillColor("#3182CE")
        .text(order._id.toString().slice(-8).toUpperCase(), columnX.orderId, y);
      doc
        .fillColor("black")
        .text(dayjs(order.createdAt).format("DD MMM YY"), columnX.date, y);
      doc.text(
        (order.user?.name || "Guest").substring(0, 15),
        columnX.customer,
        y
      );
      doc.text((order.user?.email || "-").substring(0, 18), columnX.email, y, {
        width: 80,
      });
      doc.text(order.paymentMethod.substring(0, 10), columnX.payment, y);

      // Status with color
      const statusColor =
        order.paymentStatus === "paid"
          ? "#48BB78"
          : order.paymentStatus === "pending"
          ? "#ED8936"
          : "#E53E3E";
      doc.fillColor(statusColor).text(order.paymentStatus, columnX.status, y);

      doc
        .fillColor("black")
        .font("Helvetica-Bold")
        .text(`₹${order.totalPrice}`, columnX.total, y);
      doc.font("Helvetica");

      y += rowHeight;

      // Order items (indented)
      order.orderItems.forEach((item, idx) => {
        if (y > 740) {
          doc.addPage();
          y = 50;
        }

        let itemName = "N/A";
        let color = "N/A";
        let size = "N/A";

        if (item.type === "item") {
          itemName = item.itemDetails?.item?.name || "Item";
          // Get color and size from itemDetails
          color = item.itemDetails?.selectedColor || "N/A";
          size = item.itemDetails?.selectedSize || "N/A";
        }

        if (item.type === "plant") {
          itemName = `${item.comboDetails?.plant?.name || "Plant"} + ${
            item.comboDetails?.pot?.name || "Pot"
          }`;
          // Get color and size from comboDetails
          color = item.comboDetails?.selectedColor || "N/A";
          size = item.comboDetails?.selectedSize || "N/A";
        }

        doc
          .fontSize(7.5)
          .fillColor("#4A5568")
          .text(
            `  ${
              idx + 1
            }. ${itemName} • Color: ${color} • Size: ${size} • Qty: ${
              item.quantity
            } • ₹${item.price}`,
            columnX.orderId + 5,
            y,
            { width: 450 }
          )
          .fillColor("black");

        y += 14;
      });

      y += 6;
      doc.moveTo(40, y).lineTo(555, y).lineWidth(0.5).stroke("#E2E8F0");
      y += 10;
    });

    // Footer
    const footerY = 780;
    doc
      .fontSize(8)
      .fillColor("#718096")
      .text("Generated by Order Management System", 40, footerY, {
        align: "center",
        width: 515,
      });

    doc.end();
  } catch (error) {
    next(error);
  }
};

export const getPopularProducts = async (req, res, next) => {
  try {
    const BESTSELLER_LIMIT = 5;

    const bestSellers = await Order.aggregate([
      { $unwind: "$orderItems" },

      {
        $project: {
          productType: "$orderItems.type",
          quantity: "$orderItems.quantity",
          productId: {
            $cond: [
              { $eq: ["$orderItems.type", "item"] },
              "$orderItems.itemDetails.item",
              "$orderItems.comboDetails.plant",
            ],
          },
        },
      },

      {
        $match: {
          productId: { $ne: null },
        },
      },

      {
        $group: {
          _id: "$productId",
          productType: { $first: "$productType" },
          totalOrders: { $sum: 1 },
          totalQuantity: { $sum: "$quantity" },
        },
      },

      // Bestseller rule
      { $sort: { totalOrders: -1, totalQuantity: -1 } },

      { $limit: BESTSELLER_LIMIT },
    ]);

    res.status(200).json({
      success: true,
      message: "Top bestselling products",
      count: bestSellers.length,
      data: bestSellers,
    });
  } catch (error) {
    next(error);
  }
};
