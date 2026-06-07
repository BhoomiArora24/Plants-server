import { body, validationResult } from "express-validator";
import mongoose from "mongoose";

export const validateRating = [
  // userId validation (required for rating creation)
  body("userId")
    .notEmpty()
    .withMessage("userId is required")
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid userId format"),

  // itemId validation (required)
  body("itemId")
    .notEmpty()
    .withMessage("itemId is required")
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid itemId format"),

  // rating validation
  body("rating")
    .notEmpty()
    .withMessage("rating is required")
    .isFloat({ min: 1, max: 5 })
    .withMessage("rating must be a number between 1 and 5"),

  // feedback (optional string)
  body("feedback")
    .optional()
    .isString()
    .withMessage("feedback must be a string")
    .isLength({ max: 300 })
    .withMessage("feedback cannot exceed 300 characters"),

  // updatedBy (optional ObjectId)
  body("updatedBy")
    .optional()
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid updatedBy ID format"),

  // Final validation middleware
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
