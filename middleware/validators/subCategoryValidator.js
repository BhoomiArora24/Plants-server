import { body, validationResult } from "express-validator";
import mongoose from "mongoose";

export const validateSubCategory = [
  // Validate categoryId (required)
  body("categoryId")
    .notEmpty()
    .withMessage("categoryId is required")
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid categoryId format"),

  // Validate subCategoryName (required and must be a non-empty array of strings)
  body("subCategoryName")
    .isString()
    .withMessage("Each subCategoryName value must be a string")
    .isLength({ min: 2 })
    .withMessage("Each subCategoryName must be at least 2 characters long"),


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

export const validateEditSubCategory = [
  // Validate categoryId (required)
  body("categoryId")
    .notEmpty()
    .withMessage("categoryId is required")
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid categoryId format"),

  // Validate subCategoryName (required and must be a non-empty array of strings)
  body("newSubCategoryName")
    .isString()
    .withMessage("Each subCategoryName value must be a string")
    .isLength({ min: 2 })
    .withMessage("Each subCategoryName must be at least 2 characters long"),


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
