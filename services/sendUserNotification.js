import Notification from "../models/notification/notification.model.js";
import NotificationSettings from "../models/notification/notificationSettings.model.js";
import { io, onlineUsers } from "../server.js";
import Email from "../utils/email.js";
import User from "../models/auth/auth.model.js";

export async function sendUserNotification({
  userId,
  title,
  message,
  type = "marketing", // or order | shipping
  emailContent = null
}) {
  // Save to DB
  const notif = await Notification.create({
    user: userId,
    title,
    message,
    type,
  });

  // Push via socket.io (if online)
  const socketId = onlineUsers[userId];
  if (socketId) {
    io.to(socketId).emit("notification", notif);
  }

  // Check settings for email permission
  const settings = await NotificationSettings.findOne({ user: userId });

  if (settings?.emailNotifications) {
    const user = await User.findById(userId).select("email name");
    const email = new Email(user);

    await email.send(
      `PlantV - ${title}`,
      emailContent || `<h2>${title}</h2><p>${message}</p>`
    );
  }

  return notif;
}
