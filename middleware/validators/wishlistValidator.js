import { body, param, validationResult } from "express-validator";
import mongoose from "mongoose";

// Validator for adding an item to wishlist
export const addToWishlistValidator = [
  body("productId")
    .trim()
    .notEmpty()
    .withMessage("productId is required")
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid productId format"),

  body("productType")
    .trim()
    .notEmpty()
    .withMessage("productType is required")
    .isIn(["item", "plantWithPot"])
    .withMessage("productType must be either 'item' or 'plantWithPot'"),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res
        .status(400)
        .json({ success: false, message: errors.array()[0].msg });
    }
    next();
  },
];

// Validator for removing an item from wishlist
// (Assumes you're deleting via wishlist item `_id` param)
export const removeFromWishlistValidator = [
  param("wishlistId")
    .trim()
    .notEmpty()
    .withMessage("wishlistId is required")
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid wishlistId format"),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res
        .status(400)
        .json({ success: false, message: errors.array()[0].msg });
    }
    next();
  },
];
