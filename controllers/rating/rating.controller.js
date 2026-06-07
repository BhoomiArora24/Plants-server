import { uploadToCloudinary } from "../../helpers/cloudinary.helper.js";
import itemModel from "../../models/product/item.product.js";
import plantModel from "../../models/product/plant.product.js";
import Rating from "../../models/rating/rating.model.js";
import {
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from "../../utils/customError.js";

export const addRating = async (req, res, next) => {
  try {
    const userId = req?.user?.id;
    if (!userId) throw new UnauthorizedError("Unauthorized");

    const { itemId, rating, feedback, orderId } = req?.body || {};
    if (!itemId || !rating) {
      throw new ValidationError("itemId and rating are required");
    }

    // Detect type dynamically
    let type;
    let modelExists = false;

    const item = await itemModel.findById(itemId);
    if (item) {
      type = "item";
      modelExists = true;
    }

    const plant = await plantModel.findById(itemId);
    if (plant) {
      type = "Plant";
      modelExists = true;
    }

    if (!modelExists) {
      throw new NotFoundError("No item or plant found for this ID");
    }

    // Prevent duplicate rating by same user
    const existing = await Rating.findOne({ userId, itemId, type });
    if (existing) {
      throw new ValidationError("You already rated this item.");
    }
    // Upload images via Cloudinary helper
    let uploadedImages = [];
    if (req.files && req.files.length > 0) {
      uploadedImages = await uploadToCloudinary(req.files, "ratings");
    }

    // Create rating
    const ratingData = await Rating.create({
      userId,
      itemId,
      type,
      rating,
      feedback,
      orderId,
      ratingImg: uploadedImages,
    });

    const ratings = await Rating.find({ itemId });

    let totalRating = 0;
    ratings.forEach((r) => {
      totalRating += r.rating;
    });

    const total = ratings.length;
    const average = total > 0 ? totalRating / total : 0;
    if (item) {
      await itemModel.findByIdAndUpdate(itemId, {
        rating: {
          average,
          total,
        },
      });
    }
    if (plant) {
      await plantModel.findByIdAndUpdate(itemId, {
        rating: {
          average,
          total,
        },
      });
    }
    // Populate dynamically
    const populatedRating = await Rating.findById(ratingData._id)
      .populate("userId", "name email image")
      .populate({
        path: "itemId",
        model: type,
      });

    return res.status(201).json({
      success: true,
      message: "Rating added successfully",
      data: populatedRating,
    });
  } catch (error) {
    next(error);
  }
};

// Update Rating
export const updateRating = async (req, res, next) => {
  try {
    const userId = req?.user?.id;
    const { ratingId } = req?.params || {};
    const { rating, feedback } = req?.body || {};

    if (!userId) throw new UnauthorizedError("Unauthorized");

    // Find existing rating
    const existingRating = await Rating.findOne({ _id: ratingId, userId });
    if (!existingRating) {
      throw new NotFoundError("Rating not found or not authorized");
    }

    // Upload images via Cloudinary helper
    let uploadedImages = [];
    if (req.files && req.files.length > 0) {
      uploadedImages = await uploadToCloudinary(req.files, "ratings");
    }

    // Update document
    const updatedRating = await Rating.findOneAndUpdate(
      { _id: ratingId, userId },
      { rating, feedback, ratingImg: uploadedImages, updatedBy: userId },
      { new: true }
    )
      .populate("userId", "name email image")
      .populate({
        path: "itemId",
        model: existingRating.type, // dynamically use stored model type
      });

    const ratings = await Rating.find({ itemId: updatedRating?.itemId });

    let totalRating = 0;
    ratings.forEach((r) => {
      totalRating += r.rating;
    });

    const total = ratings.length;
    const average = total > 0 ? totalRating / total : 0;
    if (updatedRating.type == "item") {
      await itemModel.findByIdAndUpdate(updatedRating.itemId, {
        rating: {
          average,
          total,
        },
      });
    }
    if (updatedRating.type == "Plant") {
      await itemModel.findByIdAndUpdate(updatedRating.itemId, {
        rating: {
          average,
          total,
        },
      });
    }

    console.log(updatedRating);
    // Populate dynamically
    const populatedRating = await Rating.findById(updatedRating._id)
      .populate("userId", "name email image")
      .populate({
        path: "itemId",
        model: updatedRating.type,
      });

    return res.status(200).json({
      success: true,
      message: "Rating updated successfully",
      data: populatedRating,
    });
  } catch (error) {
    next(error);
  }
};

// Delete Rating
export const deleteRating = async (req, res, next) => {
  try {
    const userId = req?.user?.id;
    const { ratingId } = req?.params || {};

    const deletedRating = await Rating.findOneAndDelete({
      _id: ratingId,
      userId,
    });

    if (!deletedRating) {
      throw new NotFoundError("Rating not found or not authorized");
    }

    return res.status(200).json({
      success: true,
      message: "Rating deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const getAllRatings = async (req, res, next) => {
  try {
    const userId = req?.user?._id; // Optional, for isLiked check
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Count total ratings
    const totalRatings = await Rating.countDocuments();

    // Fetch paginated ratings
    const ratings = await Rating.find()
      .populate("userId", "name email image")
      .populate("itemId")
      .populate("OrderId")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Format ratings with like info
    const ratingData = ratings.map((r) => ({
      ...r.toObject(),
      likeCount: r.likes?.length || 0,
      isLiked: userId ? r.likes?.includes(userId) : false,
    }));

    return res.status(200).json({
      success: true,
      message: "Ratings fetched successfully",
      currentPage: page,
      totalPages: Math.ceil(totalRatings / limit),
      totalRatings,
      count: ratings.length,
      data: ratingData,
    });
  } catch (error) {
    next(error);
  }
};

// Get Ratings By User ID
export const getRatingsByUser = async (req, res, next) => {
  try {
    const userId = req?.params?.userId || req?.user?.id;
    console.log(userId);
    const ratings = await Rating.find({ userId })
      .populate("userId", "name email image")
      .populate("itemId") // Mongoose handles refPath automatically
      .populate("orderId")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: ratings.length,
      data: ratings,
    });
  } catch (error) {
    next(error);
  }
};
export const getRatingByItem = async (req, res, next) => {
  try {
    const { itemId } = req?.params;
    const userId = req?.user?._id;

    if (!itemId) {
      throw new ValidationError("itemId is required");
    }

    // Pagination setup
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Count total ratings for this item
    const totalRatings = await Rating.countDocuments({ itemId });

    // Fetch paginated ratings
    const ratings = await Rating.find({ itemId })
      .populate("userId", "name email image")
      .populate("itemId")
      .populate("orderId")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Calculate average rating across all ratings for this item
    const allRatings = await Rating.find({ itemId });
    const avgRating =
      allRatings.reduce((acc, r) => acc + (r.rating || 0), 0) /
      allRatings.length;

    // Add like data
    const ratingData = ratings.map((r) => ({
      ...r.toObject(),
      likeCount: r.likes?.length || 0,
      isLiked: userId ? r.likes?.includes(userId) : false,
    }));

    // Send paginated response
    return res.status(200).json({
      success: true,
      message: "Ratings fetched successfully",
      averageRating: Number(avgRating.toFixed(1)),
      totalRatings,
      currentPage: page,
      totalPages: Math.ceil(totalRatings / limit),
      count: ratings.length,
      data: ratingData,
    });
  } catch (error) {
    next(error);
  }
};

export const likeRating = async (req, res, next) => {
  try {
    const userId = req?.user?.id;
    const { ratingId } = req.params;

    if (!userId) throw new UnauthorizedError("Unauthorized");

    const rating = await Rating.findById(ratingId);
    if (!rating) throw new NotFoundError("Rating not found");

    // Check if user already liked
    const alreadyLiked = rating.likes.includes(userId);

    if (alreadyLiked) {
      // Unlike
      rating.likes.pull(userId);
    } else {
      // Like
      rating.likes.push(userId);
    }

    await rating.save();

    return res.status(200).json({
      success: true,
      message: alreadyLiked ? "Unliked successfully" : "Liked successfully",
      likesCount: rating.likes.length,
      data: rating,
    });
  } catch (error) {
    next(error);
  }
};
