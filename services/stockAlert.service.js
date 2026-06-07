import NotifyRequest from "../models/notification/notify.model.js";
import itemModel from "../models/product/item.product.js";
import Notification from "../models/notification/notification.model.js";
import NotificationSettings from "../models/notification/notificationSettings.model.js";
import Email from "../utils/email.js";
import { io, onlineUsers } from "../server.js";
import userModel from "../models/auth/auth.model.js";

export async function checkAndSendStockAlerts(productId) {
  const product = await itemModel.findById(productId);
  if (!product) return;

  const requests = await NotifyRequest.find({
    product: productId,
    notified: false,
  });
  
  if (requests.length === 0) return;

  for (const req of requests) {
    let inStock = false;

    // Check variant/color stock
    if (product.variants.length > 0) {
      for (const variant of product.variants) {
        if (
          (!req.variantLabel || req.variantLabel === variant.label) &&
          variant.availableColors?.some(
            (c) =>
              (!req.color || c.color === req.color) &&
              c.stock > 0
          )
        ) {
          inStock = true;
          break;
        }
      }
    } else if (product.stock > 0) {
      inStock = true;
    }

    if (!inStock) continue;

    // Send notifications
    const user = await userModel.findById(req.user);
    const settings =
      (await NotificationSettings.findOne({ user: user._id })) ||
      { emailNotifications: true, pushNotifications: true };

    // Save in-app notification
    const notification = await Notification.create({
      user: user._id,
      title: "Back in Stock!",
      message: `${product.name} is now available.`,
      type: "restock",
    });

    // Push Notification
    if (settings.pushNotifications) {
      const socketId = onlineUsers[user._id];
      if (socketId) io.to(socketId).emit("notification", notification);
    }

    // Email Notification
    if (settings.emailNotifications) {
      const email = new Email(user);
      const msg = `
        <h1>Good News!</h1>
        <p>The product <strong>${product.name}</strong> is back in stock.</p>
      `;
      await email.send("Product Back in Stock", msg);
    }

    // Mark request as completed
    req.notified = true;
    await req.save();
  }
}
