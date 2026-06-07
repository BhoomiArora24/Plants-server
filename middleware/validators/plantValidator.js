import { body, validationResult } from "express-validator";
import mongoose from "mongoose";

export const validateAddPlant = [
  // plantId validation
  body("plantId")
    .notEmpty()
    .withMessage("plantId is required")
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid plantId format"),

  // availableSizes array validation
  body("availableSizes")
    .isArray({ min: 1 })
    .withMessage("availableSizes must be a non-empty array"),

  // Validate each size object
  body("availableSizes.*.size")
    .notEmpty()
    .withMessage("Each size must have a 'size' field")
    .isIn(["Small", "Medium", "Large"])
    .withMessage("Invalid size. Allowed values: Small, Medium, Large"),

  // Validate potsList inside each size
  body("availableSizes.*.potsList")
    .isArray({ min: 1 })
    .withMessage("Each size must contain at least one pot in potsList"),

  // potId validation
  body("availableSizes.*.potsList.*.potId")
    .notEmpty()
    .withMessage("potId is required for each pot")
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid potId format"),

  // price validation
  body("availableSizes.*.potsList.*.priceWithPot")
    .isFloat({ min: 0 })
    .withMessage("priceWithPot must be a positive number"),

  body("availableSizes.*.potsList.*.offerPrice")
    .isFloat({ min: 0 })
    .withMessage("offerPrice must be a positive number"),

  // availableColors validation
  body("availableSizes.*.potsList.*.availableColors").optional()
    .isArray({ min: 1 })
    .withMessage("Each pot must have at least one color in availableColors"),

  // color field validation
  body("availableSizes.*.potsList.*.availableColors.*.color")
    .notEmpty()
    .withMessage("Color name is required"),

  // stock (optional but must be >= 0 if provided)
  body("availableSizes.*.potsList.*.availableColors.*.stock")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Stock must be a non-negative integer"),

  // shippingInfo (optional but must be numeric if provided)
  body("shippingInfo").optional().isObject().withMessage("shippingInfo must be an object"),
  body("shippingInfo.length").optional().isFloat({ min: 0 }),
  body("shippingInfo.breadth").optional().isFloat({ min: 0 }),
  body("shippingInfo.height").optional().isFloat({ min: 0 }),
  body("shippingInfo.weight").optional().isFloat({ min: 0 }),

  // createdBy / updatedBy (optional but must be ObjectId if present)
  body("createdBy")
    .optional()
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid createdBy ID format"),
  body("updatedBy")
    .optional()
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid updatedBy ID format"),

  // Final validation middleware
(req, res, next) => {
  const errors = validationResult(req);

  // ---- IMAGE VALIDATION ----
  const images = req.files || [];

  let expectedImageCount = 0;

  if (Array.isArray(req.body.availableSizes)) {
    req.body.availableSizes.forEach(size => {
      size.potsList?.forEach(pot => {
        expectedImageCount += pot.availableColors?.length || 0;
      });
    });
  }

  if (expectedImageCount > 0 && images.length !== expectedImageCount) {
    return res.status(400).json({
      success: false,
      message: "Each color must have one imageWithPlant uploaded",
    });
  }

  // ---- BODY VALIDATION ERRORS ----
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
    });
  }

  next();
},
];


export const validateEditPlant = [


  // availableSizes array validation
  body("availableSizes")
    .isArray({ min: 1 })
    .withMessage("availableSizes must be a non-empty array"),

  // Validate each size object
  body("availableSizes.*.size")
    .notEmpty()
    .withMessage("Each size must have a 'size' field")
    .isIn(["Small", "Medium", "Large"])
    .withMessage("Invalid size. Allowed values: Small, Medium, Large"),

  // Validate potsList inside each size
  body("availableSizes.*.potsList")
    .isArray({ min: 1 })
    .withMessage("Each size must contain at least one pot in potsList"),

  // potId validation
  body("availableSizes.*.potsList.*.potId")
    .notEmpty()
    .withMessage("potId is required for each pot")
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid potId format"),

  // price validation'

  body("availableSizes.*.potsList.*.priceWithPot")
    .isFloat({ min: 0 })
    .withMessage("priceWithPot must be a positive number"),

  body("availableSizes.*.potsList.*.offerPrice")
    .isFloat({ min: 0 })
    .withMessage("offerPrice must be a positive number"),

  // availableColors validation
  body("availableSizes.*.potsList.*.availableColors")
    .isArray({ min: 1 })
    .withMessage("Each pot must have at least one color in availableColors"),

  // color field validation
  body("availableSizes.*.potsList.*.availableColors.*.color")
    .notEmpty()
    .withMessage("Color name is required"),

  // stock (optional but must be >= 0 if provided)
  body("availableSizes.*.potsList.*.availableColors.*.stock")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Stock must be a non-negative integer"),

  // shippingInfo (optional but must be numeric if provided)
  body("shippingInfo").optional().isObject().withMessage("shippingInfo must be an object"),
  body("shippingInfo.length").optional().isFloat({ min: 0 }),
  body("shippingInfo.breadth").optional().isFloat({ min: 0 }),
  body("shippingInfo.height").optional().isFloat({ min: 0 }),
  body("shippingInfo.weight").optional().isFloat({ min: 0 }),

  // createdBy / updatedBy (optional but must be ObjectId if present)
  body("createdBy")
    .optional()
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid createdBy ID format"),
  body("updatedBy")
    .optional()
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid updatedBy ID format"),

  // Final validation middleware
(req, res, next) => {
  const errors = validationResult(req);


  // ---- BODY VALIDATION ERRORS ----
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
    });
  }

  next();
},
];
