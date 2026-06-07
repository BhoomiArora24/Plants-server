import { body, validationResult } from "express-validator";

export const validatePendingUser = [
  // Validate email (required, must be valid format)
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email format"),

  // Validate OTP (required, must be string or numeric)
  body("otp")
    .trim()
    .notEmpty()
    .withMessage("OTP is required")
    .isLength({ min: 4, max: 8 })
    .withMessage("OTP must be between 4 and 8 characters"),

  // Optional isVerified (boolean)
  body("isVerified")
    .optional()
    .isBoolean()
    .withMessage("isVerified must be a boolean"),

  // Optional isUsed (boolean)
  body("isUsed")
    .optional()
    .isBoolean()
    .withMessage("isUsed must be a boolean"),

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
