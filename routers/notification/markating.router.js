import express from "express";
import { getAllNotification, getNotificationByUser, notificationSeen, readAllNotification, sendMarketingNotification } from "../../controllers/admin/Marketing.controller.js";
import authAdmin from "../../middleware/authAdmin.js";
import authUser from "../../middleware/auth.js";

const MarketingRouter = express.Router();

// Admin-only route
MarketingRouter.post("/marketing", authAdmin, sendMarketingNotification);
MarketingRouter.get("/get-notification",authUser,getNotificationByUser);
MarketingRouter.get('/get-all',authAdmin,getAllNotification);
MarketingRouter.post('/read/:id',authUser,notificationSeen);
MarketingRouter.post('/read-all',authUser,readAllNotification);
export default MarketingRouter;
