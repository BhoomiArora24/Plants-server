import { body, validationResult } from "express-validator";
import mongoose from "mongoose";

export const validateReview = [
  // user (required)
  body("user")
    .notEmpty()
    .withMessage("User ID is required")
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid user ID format"),

  // emotionImage (required)
  body("emotionImage")
    .notEmpty()
    .withMessage("Emotion image is required")
    .isString()
    .withMessage("Emotion image must be a string")
    .isURL()
    .withMessage("Emotion image must be a valid URL"),

  // reviewText (required)
  body("reviewText")
    .notEmpty()
    .withMessage("Review text is required")
    .isString()
    .withMessage("Review text must be a string")
    .isLength({ min: 10, max: 1000 })
    .withMessage("Review text must be between 10 and 1000 characters"),

  // rating (optional but must be between 1–5)
  body("rating")
    .optional()
    .isFloat({ min: 1, max: 5 })
    .withMessage("Rating must be between 1 and 5"),

  // isApproved (optional boolean)
  body("isApproved")
    .optional()
    .isBoolean()
    .withMessage("isApproved must be a boolean value"),

  // approvedBy (optional, must be valid ObjectId)
  body("approvedBy")
    .optional()
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid approvedBy ID format"),

  // Final error handler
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
