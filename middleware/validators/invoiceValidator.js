import { body, validationResult } from "express-validator";
import mongoose from "mongoose";

const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

export const createInvoiceValidation = [
  // Vendor
  body("vendorId")
    .notEmpty().withMessage("vendorId is required")
    .custom(isValidObjectId).withMessage("vendorId must be a valid ObjectId"),

  // Invoice ID
  body("invoiceId")
    .notEmpty().withMessage("invoiceId is required")
    .isString().withMessage("invoiceId must be a string"),

  // Items Array
  body("items")
    .isArray({ min: 1 }).withMessage("items must be a non-empty array"),

  // Item Fields
  body("items.*.productId")
    .notEmpty().withMessage("productId is required")
    .custom(isValidObjectId).withMessage("productId must be a valid ObjectId"),

  body("items.*.size")
    .notEmpty().withMessage("size is required")
    .isString().withMessage("size must be a string"),

  body("items.*.color")
    .notEmpty().withMessage("color is required")
    .isString().withMessage("color must be a string"),

  body("items.*.quantity")
    .notEmpty().withMessage("quantity is required")
    .isInt({ min: 1 }).withMessage("quantity must be at least 1"),

  body("items.*.buy_price")
    .notEmpty().withMessage("buy_price is required")
    .isFloat({ min: 0 }).withMessage("buy_price must be a positive number"),

  // Total Amount
  body("totalAmount")
    .notEmpty().withMessage("totalAmount is required")
    .isFloat({ min: 0 }).withMessage("totalAmount must be a positive number"),

  // Dates
  body("invoiceDate")
    .optional()
    .isISO8601().withMessage("invoiceDate must be a valid date"),

  body("dueDate")
    .optional()
    .isISO8601().withMessage("dueDate must be a valid date"),

  // Payment
  body("paymentStatus")
    .optional()
    .isIn(["Paid", "Unpaid", "Overdue"])
    .withMessage("Invalid payment status"),

  body("paymentMethod")
    .optional()
    .isIn(["Cash", "Credit Card", "Bank Transfer", "Cheque", "Other"])
    .withMessage("Invalid payment method"),

  body("transactionId")
    .optional()
    .isString().withMessage("transactionId must be a string"),

  // Notes
  body("notes")
    .optional()
    .isString().withMessage("notes must be a string"),

  // Created By
  body("createdBy")
    .notEmpty().withMessage("createdBy is required")
    .custom(isValidObjectId).withMessage("createdBy must be a valid ObjectId"),

  body("updatedBy")
    .optional()
    .custom(isValidObjectId).withMessage("updatedBy must be a valid ObjectId"),

  // First error response only
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const firstError = errors.array()[0];
      return res.status(400).json({
        success: false,
        message: firstError.msg,
      });
    }
    next();
  },
];
