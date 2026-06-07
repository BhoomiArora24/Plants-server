import { body, validationResult } from "express-validator";
import mongoose from "mongoose";

const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

export const validateVendor = [
  // Vendor Name
  body("vendorName")
    .trim()
    .notEmpty().withMessage("Vendor name is required.")
    .isLength({ min: 2 }).withMessage("Vendor name must be at least 2 characters long."),

  // Vendor Email
  body("vendorEmail")
    .trim()
    .notEmpty().withMessage("Vendor email is required.")
    .isEmail().withMessage("Invalid email format.")
    .normalizeEmail(),

  // Vendor Phone
  body("vendorPhone")
    .trim()
    .notEmpty().withMessage("Vendor phone is required.")
    .isMobilePhone("any").withMessage("Invalid phone number."),

  // GST Number (India – 15 chars)
  body("GSTNumber")
    .trim()
    .notEmpty().withMessage("GST number is required.")
    .isLength({ min: 15, max: 15 })
    .withMessage("GST number must be exactly 15 characters long."),

  // Address
  body("address")
    .trim()
    .notEmpty().withMessage("Address is required."),

  // City
  body("city")
    .trim()
    .notEmpty().withMessage("City is required.")
    .isString().withMessage("City must be a string."),

  // State
  body("state")
    .trim()
    .notEmpty().withMessage("State is required.")
    .isString().withMessage("State must be a string."),

  // Due Amount
  body("dueAmount")
    .optional()
    .isFloat({ min: 0 }).withMessage("Due amount must be a non-negative number."),

  // Block Status
  body("isBlocked")
    .optional()
    .isBoolean().withMessage("isBlocked must be true or false."),

  // Created By
  body("createdBy").optional()
    .notEmpty().withMessage("createdBy is required.")
    .custom(isValidObjectId).withMessage("createdBy must be a valid ObjectId"),

  // Updated By
  body("updatedBy")
    .optional()
    .custom(isValidObjectId).withMessage("updatedBy must be a valid ObjectId"),

  // Send first validation error only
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
