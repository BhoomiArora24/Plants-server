import express from "express";
import { sendMarketingBroadcastController } from "../../controllers/admin/notification.controller.js";
import authAdmin from "../../middleware/authAdmin.js";

const notificationRouter = express.Router();

// Only Admin can send marketing broadcasts
notificationRouter.post("/broadcast/marketing", authAdmin, sendMarketingBroadcastController);
export default notificationRouter;
