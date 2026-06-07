import { body, validationResult } from "express-validator";
import mongoose from "mongoose";

const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

export const createBlogValidation = [
  // Title
  body("title")
    .trim()
    .notEmpty().withMessage("Title is required.")
    .isLength({ min: 5 }).withMessage("Title must be at least 5 characters long."),

  // Slug (optional, auto-generated if missing)
  body("slug")
    .optional()
    .isSlug().withMessage("Slug must be URL-friendly."),

  // Main Category
  body("mainCategory")
    .optional()
    .trim()
    .isString().withMessage("Main category must be a string."),

  // Description
  body("description")
    .trim()
    .notEmpty().withMessage("Description is required.")
    .isLength({ min: 20 }).withMessage("Description must be at least 20 characters long."),

  // Table of Contents
  body("tableOfContents")
    .optional()
    .isArray().withMessage("Table of contents must be an array."),

  body("tableOfContents.*")
    .optional()
    .isString().withMessage("Each table of contents entry must be a string."),

  // Sections
  body("sections")
    .optional()
    .isArray({ min: 1 }).withMessage("Sections must be a non-empty array."),

  body("sections.*.subTitle")
    .notEmpty().withMessage("Section subtitle is required.")
    .isString().withMessage("Section subtitle must be a string."),

  body("sections.*.subDescription")
    .notEmpty().withMessage("Section description is required.")
    .isString().withMessage("Section description must be a string."),

  body("sections.*.recommendedProducts")
    .optional()
    .isArray().withMessage("recommendedProducts must be an array."),

  body("sections.*.recommendedProducts.*")
    .optional()
    .custom(isValidObjectId)
    .withMessage("Invalid product ID in recommendedProducts."),

  // Overall Recommendations
  body("overallRecommendations")
    .optional()
    .isArray().withMessage("overallRecommendations must be an array."),

  body("overallRecommendations.*")
    .optional()
    .custom(isValidObjectId)
    .withMessage("Invalid product ID in overallRecommendations."),

  // Browse Other Topics
  body("browseOtherTopics")
    .optional()
    .isArray().withMessage("browseOtherTopics must be an array."),

  body("browseOtherTopics.*")
    .optional()
    .custom(isValidObjectId)
    .withMessage("Invalid blog ID in browseOtherTopics."),

  // Tags
  body("tags")
    .optional()
    .isArray().withMessage("Tags must be an array."),

  body("tags.*")
    .optional()
    .isString().withMessage("Each tag must be a string."),

  // Created By
  body("createdBy")
    .optional()
    .custom(isValidObjectId)
    .withMessage("createdBy must be a valid ObjectId."),

  // Banner Image (handled via multer)
  body("bannerImage").custom((value, { req }) => {
    if (!req.file) return true; // optional
    if (!req.file.mimetype.startsWith("image/")) {
      throw new Error("Banner image must be an image file.");
    }
    return true;
  }),

  // First error only
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
      });
    }
    next();
  },
];
