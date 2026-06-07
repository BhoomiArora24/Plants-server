import User from "../../models/auth/auth.model.js";
import Notification from "../../models/notification/notification.model.js";
import NotificationSettings from "../../models/notification/notificationSettings.model.js";
import Email from "../../utils/email.js";
import { io, onlineUsers } from "../../server.js";
import { UnauthorizedError } from "../../utils/customError.js";
import { BadRequestError } from "openai";

/**
 * ADMIN: Send Marketing Notification to ALL or SELECTED users
 */
export const sendMarketingNotification = async (req, res, next) => {
  try {
    const { userIds, title, message, htmlContent } = req.body;

    if (!title || !message) {
      return res.status(400).json({
        success: false,
        message: "Title and message are required."
      });
    }

    // Fetch users
    let users;
    if (Array.isArray(userIds) && userIds.length > 0) {
      // Send to specific users
      users = await User.find({ _id: { $in: userIds } }).select("email name");
    } else {
      // Send to ALL USERS
      users = await User.find().select("email name");
    }

    let sentCount = 0;

    for (const user of users) {
      // Check marketing settings
      const settings = await NotificationSettings.findOne({ user: user._id });

      //  Save notification into DB
      const created = await Notification.create({
        user: user._id,
        title,
        message,
        type: "marketing",
      });

      //  Real-time push
      const socketId = onlineUsers[user._id];
      if (socketId) {
        io.to(socketId).emit("notification", created);
      }

      // Send email (only if enabled)
      if (settings?.marketingUpdates) {
        const email = new Email(user);
        await email.send(
          `PlantV - ${title}`,
          htmlContent || `<h2>${title}</h2><p>${message}</p>`
        );
      }

      sentCount++;
    }

    return res.status(200).json({
      success: true,
      message: `Marketing notification sent to ${sentCount} users.`,
    });

  } catch (error) {
      next(error)
  }
};

export const notificationSeen = async(req,res,next) =>{
try {
  const userId = req?.user?.id || req?.user?._id;
  if(!userId){
    throw new UnauthorizedError()
  }
  const id = req?.params?.id;
  if(!id){
    throw new BadRequestError("ID not found")
  }
  await Notification.findByIdAndUpdate(id,{
      read:true
  })
  res.status(200).json({success:true,message:"success"})
} catch (error) {
  console.log(error)
  next(error)
}
}

export const readAllNotification = async(req,res,next) =>{
  try {
      const userId = req?.user?.id || req?.user?._id;
      if(!userId){
        throw new UnauthorizedError()
      }
      await Notification.updateMany(
        {user:userId},
        {$set:{read:true}}
      );
      res.status(200).json({success:true,message:"success"})
  } catch (error) {
    next(error)
  }
}
export const getNotificationByUser = async(req,res,next) =>{
  try {
      const userId = req?.user?.id || req?.user?._id;
      if(!userId){
          throw new UnauthorizedError()
      }
      console.log(userId)
      const notification = await Notification.find({user:userId}).sort({ createdAt: -1 }); 

      res.status(200).json({success:true,message:"Success",data:notification})
  } catch (error) {
    next(error)
  }
}

export const getAllNotification = async(req,res) =>{
  try {
      const notification = await Notification.find({});
      res.status(200).json({success:true,message:"Success",data:notification})
  } catch (error) {
    next(error)
  }
}