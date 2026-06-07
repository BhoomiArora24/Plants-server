import User from "../models/auth/address.model.js";
import Notification from "../models/notification/notification.model.js";
import NotificationSettings from "../models/notification/notificationSettings.model.js";
import Email from "../utils/email.js";
import { io, onlineUsers } from "../server.js";

export async function sendBroadcastMarketing({ title, message, htmlContent }) {
  
  const users = await User.find().select("_id email name");

  for (const user of users) {
    const settings = await NotificationSettings.findOne({ user: user._id });

    //  Save DB Notification
    const notif = await Notification.create({
      user: user._id,
      title,
      message,
      type: "marketing",
    });

    //  Push via socket
    const socketId = onlineUsers[user._id];
    if (socketId) {
      io.to(socketId).emit("notification", notif);
    }

    // Email (only if they allowed marketing updates)
    if (settings?.marketingUpdates) {
      const email = new Email(user);
      await email.send(`PlantV - ${title}`, htmlContent);
    }
  }

  return { success: true, total: users.length };
}


