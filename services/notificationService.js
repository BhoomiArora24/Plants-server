import Email from "../utils/email.js";
import Notification from "../models/notification/notification.model.js";
import NotificationSettings from "../models/notification/notificationSettings.model.js";
import { io, onlineUsers } from "../server.js";
import userModel from "../models/auth/auth.model.js";

export async function sendOrderPlacedNotification(user, order) {

  //  Save Notification in DB
  const notification = await Notification.create({
    user: user,
    title: "Order Confirmed",
    message: `Your order ${order.invoiceNumber} has been placed successfully.`,
    type: "order",
  });

  // Send Real-time Push (if online)
  const socketId = onlineUsers[user];
  if (socketId) {
    io.to(socketId).emit("notification", notification);
  }

  //  Check Notification Settings
  const userData = await userModel.findById(user)
  const settings =
    await NotificationSettings.findOne({ user: userData?._id }) ||
    await NotificationSettings.create({ user: userData?._id });

  if (settings.emailNotifications) {
    //  Send Email (your existing code)
    const email = new Email(userData);

    const message = `
      <h1>Your PlantV Order is Confirmed 🌱</h1>
      <p>Order ID: <strong>${order.invoiceNumber}</strong></p>
      <p>Your plants are being prepared for delivery!</p>
    `;

    await email.send(
      "Your Order Confirmation - PlantV",
      message
    );
  }

  return notification;
}
