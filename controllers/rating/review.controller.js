import reviewModel from "../../models/rating/review.model.js";
import { v2 as cloudinary } from "cloudinary";
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "../../utils/customError.js";

// ADD REVIEW
export const addReview = async (req, res, next) => {
  try {
    const { reviewText, rating } = req?.body || {};
    const user = req.user?.id;
    const file = req.file;

    if (!reviewText || !rating) {
      throw new ValidationError("Review text and rating are required.");
    }

    if (!file) {
      throw new ValidationError("Emotion image file is required.");
    }

    // Upload emotion image to Cloudinary
    const uploadResult = await cloudinary.uploader.upload(file.path, {
      folder: "reviews/emotions",
      resource_type: "image",
    });

    // Create and save review
    const newReview = new reviewModel({
      user,
      emotionImage: uploadResult.secure_url,
      reviewText: reviewText.trim(),
      rating,
    });

    await newReview.save();

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully and is pending approval.",
      data: newReview,
    });
  } catch (error) {
    next(error);
  }
};

//  GET ALL REVIEWS
export const getAllReviews = async (req, res, next) => {
  try {
    const reviews = await reviewModel
      .find()
      .populate("user", "name image email")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      total: reviews.length,
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};

// GET REVIEW BY ID
export const getReviewById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const review = await reviewModel.findById(id).lean();

    if (!review) {
      throw new NotFoundError("Review not found.");
    }

    return res.status(200).json({ success: true, data: review });
  } catch (error) {
    next(error);
  }
};

//APPROVE5   REVIEW
export const approveReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    const admin = req.user?.id;

    const review = await reviewModel.findById(id);
    if (!review) {
      throw new NotFoundError("Review not found.");
    }

    if (review.isApproved) {
      throw new ConflictError("Review already approved.");
    }

    review.isApproved = true;
    review.approvedBy = admin;
    await review.save();

    return res.status(200).json({
      success: true,
      message: "Review approved successfully.",
      data: review,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE REVIEW
export const deleteReview = async (req, res, next) => {
  try {
    const { id } = req.params;

    const review = await reviewModel.findById(id);
    if (!review) {
      throw new NotFoundError("Review not found.");
    }

    await review.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

export const getApprovedReview = async (req, res, next) => {
  try {
    const review = await reviewModel
      .find({ isApproved: true })
      .populate("user", "name image email")
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, data: review });
  } catch (error) {
    next(error);
  }
};
