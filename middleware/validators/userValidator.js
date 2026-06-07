import { body, validationResult } from "express-validator";

export const validateUser = [
   body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long")
    .isStrongPassword()
    .withMessage("Password must contain at least 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character"),
    
  body("referralCode")
    .optional()
    .isLength({ min: 6, max: 10 })
    .withMessage("Referral code must be 6–10 characters"),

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
