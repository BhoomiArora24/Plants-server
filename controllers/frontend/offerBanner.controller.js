import mongoose from "mongoose";
import OfferBanner from "../../models/frontend/offerSection.mode.js";
import { v2 as cloudinary } from "cloudinary";
import {
  BadRequestError,
  UnauthorizedError,
  NotFoundError,
} from "../../utils/customError.js";

// ADD OFFER BANNER (WITH CLOUDINARY IMAGE)

export const addOfferBanner = async (req, res, next) => {
  try {
    const userId = req?.user?._id || req?.user?.id;
    if (!userId) throw new UnauthorizedError();

    const {
      title,
      description,
      discountText,
      redirectLink,
      startDate,
      endDate,
    } = req?.body || {};

    if (!req?.file?.path) {
      throw new BadRequestError("Offer image is required");
    }

    // Upload to Cloudinary
    const uploadRes = await cloudinary.uploader.upload(req.file.path, {
      folder: "plant_app/offers",
    });

    const newOffer = new OfferBanner({
      title: title.trim(),
      description: description?.trim() || null,
      discountText: discountText.trim(),
      redirectLink: redirectLink?.trim() || null,
      startDate,
      endDate,
      image: uploadRes.secure_url,
      createdBy: userId,
    });

    await newOffer.save();

    return res.status(201).json({
      success: true,
      message: "Offer banner created successfully",
      data: newOffer,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE OFFER BANNER
export const updateOfferBanner = async (req, res, next) => {
  try {
    const userId = req?.user?._id || req?.user?.id;
    if (!userId) throw new UnauthorizedError();

    const offerId = req?.params?.id;
    if (!mongoose.isValidObjectId(offerId)) {
      throw new BadRequestError("Invalid Offer ID");
    }

    const offer = await OfferBanner.findById(offerId);
    if (!offer) throw new NotFoundError("Offer not found");

    const body = req?.body || {};

    if (body?.title !== undefined) offer.title = body.title.trim();
    if (body?.description !== undefined)
      offer.description = body.description?.trim() || null;
    if (body?.discountText !== undefined)
      offer.discountText = body.discountText.trim();
    if (body?.redirectLink !== undefined)
      offer.redirectLink = body.redirectLink?.trim() || null;
    if (body?.startDate !== undefined) offer.startDate = body.startDate;
    if (body?.endDate !== undefined) offer.endDate = body.endDate;

    //  Replace image if new file is uploaded
    if (req?.file?.path) {

      const uploadRes = await cloudinary.uploader.upload(req.file.path, {
        folder: "plant_app/offers",
      });

      offer.image = uploadRes.secure_url;
    }

    offer.updatedBy = userId;

    await offer.save();

    return res.status(200).json({
      success: true,
      message: "Offer banner updated successfully",
      data: offer,
    });
  } catch (error) {
    next(error);
  }
};

//  CHANGE isActive STATUS
export const toggleOfferStatus = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      throw new BadRequestError("Invalid Offer ID");
    }

    const offer = await OfferBanner.findById(id);
    if (!offer) throw new NotFoundError("Offer not found");

    offer.isActive = !offer.isActive;
    await offer.save();

    return res.status(200).json({
      success: true,
      message: `Offer is now ${offer.isActive ? "Active" : "Inactive"}`,
      data: offer,
    });
  } catch (error) {
    next(error);
  }
};

//  GET ALL OFFERS (ADMIN)

export const getAllOffers = async (req, res, next) => {
  try {
    const offers = await OfferBanner.find()
      .populate("createdBy", "name email")
      .populate("updatedBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: offers.length,
      data: offers,
    });
  } catch (error) {
    next(error);
  }
};

// GET LIVE OFFERS (WEBSITE)

export const getLiveOffers = async (req, res, next) => {
  try {
    const today = new Date();

    const offers = await OfferBanner.find({
      isActive: true,
      startDate: { $lte: today },
      endDate: { $gte: today },
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: offers,
    });
  } catch (error) {
    next(error);
  }
};

// GET OFFER BY ID

export const getOfferById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      throw new BadRequestError("Invalid Offer ID");
    }

    const offer = await OfferBanner.findById(id)
      .populate("createdBy", "name email")
      .populate("updatedBy", "name email");

    if (!offer) throw new NotFoundError("Offer not found");

    return res.status(200).json({
      success: true,
      data: offer,
    });
  } catch (error) {
    next(error);
  }
};
// DELETE OFFER (WITH CLOUDINARY CLEANUP)
export const deleteOfferBanner = async (req, res, next) => {
  try {
    const userId = req?.user?._id || req?.user?.id;
    if (!userId) throw new UnauthorizedError();

    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      throw new BadRequestError("Invalid Offer ID");
    }

    const offer = await OfferBanner.findById(id);
    if (!offer) throw new NotFoundError("Offer not found");


    await OfferBanner.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Offer banner deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
