import express from "express";
import {
  addOfferBanner,
  updateOfferBanner,
  toggleOfferStatus,
  getAllOffers,
  getLiveOffers,
  getOfferById,
  deleteOfferBanner,
} from "../../controllers/frontend/offerBanner.controller.js";
import authAdmin from "../../middleware/authAdmin.js";
import upload from "../../middleware/multer.js";

const offerBannerRouter = express.Router();

offerBannerRouter.post("/add", authAdmin, upload.single("image"), addOfferBanner);
offerBannerRouter.put("/edit/:id", authAdmin, upload.single("image"), updateOfferBanner);
offerBannerRouter.patch("/toggle/:id", authAdmin, toggleOfferStatus);
offerBannerRouter.get("/get", getAllOffers);           
offerBannerRouter.get("/live", getLiveOffers);      
offerBannerRouter.get("/get/:id", getOfferById);
offerBannerRouter.delete("/delete/:id", authAdmin, deleteOfferBanner);

export default offerBannerRouter;
