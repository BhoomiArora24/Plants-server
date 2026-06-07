import express from "express";
import authUser from "../../middleware/auth.js";
import {
  createRequest,
  getRequest,
  getRequestByUser,
  updatePriority,
  updateRequestStatus,
} from "../../controllers/support/request.controller.js";
import authAdmin from "../../middleware/authAdmin.js";
import { uploadBannerImages } from "../../middleware/multer.js";

const requestRouter = express.Router();

requestRouter.post("/create", authUser, uploadBannerImages, createRequest);
requestRouter.post("/approve/:id", authAdmin, updateRequestStatus);
requestRouter.post("/update/:id", authAdmin, updatePriority);
requestRouter.get("/by-user", authUser, getRequestByUser);
requestRouter.get("/get-all", authAdmin, getRequest);

export default requestRouter;
