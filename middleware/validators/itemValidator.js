import { body, validationResult } from "express-validator";
import mongoose from "mongoose";

export const validateAddItem = [
  // Required basic fields
  body("name").trim().notEmpty().withMessage("Item name is required"),

  body("category").trim().notEmpty().withMessage("Category is required"),

  body("description")
    .isArray({ min: 1 })
    .withMessage("Description must be a non-empty array of strings"),

  body("stock")
  .optional()
    .notEmpty()
    .withMessage("Stock is required")
    .isInt({ min: 0 })
    .withMessage("Stock must be a non-negative integer"),

  // Optional numeric fields
  body("sellingPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("sellingPrice must be a positive number"),

  body("offerPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("offerPrice must be a positive number"),

  // subCategory array (optional)
  body("subCategory")
    .optional()
    .isArray()
    .withMessage("subCategory must be an array of strings"),

  //  Variants validation (optional)
  body("variants")
    .optional()
    .isArray()
    .withMessage("variants must be an array"),

  body("variants.*.label")
    .optional()
    .isString()
    .withMessage("Each variant must have a label string"),

  body("variants.*.sellingPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("variant sellingPrice must be a positive number"),

  body("variants.*.offerPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("variant offerPrice must be a positive number"),

  body("variants.*.stock")
    .optional()
    .isInt({ min: 0 })
    .withMessage("variant stock must be a non-negative integer"),

  // Validate nested dimensions (optional)
  body("variants.*.dimensions.length")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("variant dimension length must be a positive number"),

  body("variants.*.dimensions.breadth")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("variant dimension breadth must be a positive number"),

  body("variants.*.dimensions.height")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("variant dimension height must be a positive number"),

  body("variants.*.weight")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("variant weight must be a positive number"),

  //  Color Category validation (optional)
  body("colorCategory")
    .optional()
    .isArray()
    .withMessage("colorCategory must be an array"),

  body("colorCategory.*.color")
    .optional()
    .isString()
    .withMessage("Each colorCategory item must include a color string"),

  //  Shipping Info (only if no variants)
  body("shippingInfo")
    .optional()
    .isObject()
    .withMessage("shippingInfo must be an object"),

  body("shippingInfo.length")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("shippingInfo length must be positive"),

  body("shippingInfo.breadth")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("shippingInfo breadth must be positive"),

  body("shippingInfo.height")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("shippingInfo height must be positive"),

  body("shippingInfo.weight")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("shippingInfo weight must be positive"),

  // createdBy / updatedBy
  body("createdBy")
    .optional()
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid createdBy ID"),

  body("updatedBy")
    .optional()
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid updatedBy ID"),

  // Final validation middleware
 (req, res, next) => {
  const errors = validationResult(req);

  const { colorCategory } = req.body;
  const colorImgs = req.files?.colorImg || [];

  if (colorCategory && Array.isArray(colorCategory)) {
    if (colorImgs.length !== colorCategory.length) {
      return res.status(400).json({
        success: false,
        message: "Each color category must have a corresponding image",
      });
    }
  }

  if (!req.files || !req.files.banner || req.files.banner.length === 0) {
    return res.status(400).json({
      success: false,
      message: "At least one banner image is required",
    });
  }

  if (!errors.isEmpty()) {
    return res
      .status(400)
      .json({ success: false, message: errors.array()[0].msg });
  }

  next();
}
];

export const validatEditItem = [
  // Required basic fields
  body("name").trim().notEmpty().withMessage("Item name is required"),

  body("category").trim().notEmpty().withMessage("Category is required"),

  body("description")
    .isArray({ min: 1 })
    .withMessage("Description must be a non-empty array of strings"),

  body("stock")
  .optional()
    .notEmpty()
    .withMessage("Stock is required")
    .isInt({ min: 0 })
    .withMessage("Stock must be a non-negative integer"),

  // Optional numeric fields
  body("sellingPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("sellingPrice must be a positive number"),

  body("offerPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("offerPrice must be a positive number"),

  // subCategory array (optional)
 

  //  Variants validation (optional)
  body("variants")
    .optional()
    .isArray()
    .withMessage("variants must be an array"),

  body("variants.*.label")
    .optional()
    .isString()
    .withMessage("Each variant must have a label string"),

  body("variants.*.sellingPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("variant sellingPrice must be a positive number"),

  body("variants.*.offerPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("variant offerPrice must be a positive number"),

  body("variants.*.stock")
    .optional()
    .isInt({ min: 0 })
    .withMessage("variant stock must be a non-negative integer"),

  // Validate nested dimensions (optional)
  body("variants.*.dimensions.length")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("variant dimension length must be a positive number"),

  body("variants.*.dimensions.breadth")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("variant dimension breadth must be a positive number"),

  body("variants.*.dimensions.height")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("variant dimension height must be a positive number"),

  body("variants.*.weight")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("variant weight must be a positive number"),

  //  Color Category validation (optional)
  body("colorCategory")
    .optional()
    .isArray()
    .withMessage("colorCategory must be an array"),

  body("colorCategory.*.color")
    .optional()
    .isString()
    .withMessage("Each colorCategory item must include a color string"),

  //  Shipping Info (only if no variants)
  body("shippingInfo")
    .optional()
    .isObject()
    .withMessage("shippingInfo must be an object"),

  body("shippingInfo.length")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("shippingInfo length must be positive"),

  body("shippingInfo.breadth")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("shippingInfo breadth must be positive"),

  body("shippingInfo.height")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("shippingInfo height must be positive"),

  body("shippingInfo.weight")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("shippingInfo weight must be positive"),

  // createdBy / updatedBy
  body("createdBy")
    .optional()
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid createdBy ID"),

  body("updatedBy")
    .optional()
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid updatedBy ID"),

  // Final validation middleware
 (req, res, next) => {
  const errors = validationResult(req);

  const { colorCategory } = req.body;
  const colorImgs = req.files?.colorImg || [];

  if (colorCategory && Array.isArray(colorCategory)) {
    if (colorImgs.length !== colorCategory.length) {
      return res.status(400).json({
        success: false,
        message: "Each color category must have a corresponding image",
      });
    }
  }

  if (!errors.isEmpty()) {
    return res
      .status(400)
      .json({ success: false, message: errors.array()[0].msg });
  }

  next();
}
];
