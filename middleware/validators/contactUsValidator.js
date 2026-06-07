import { body, validationResult } from "express-validator";

export const contactUsValidator = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email address"),

  body("supportEmail")
    .trim()
    .notEmpty()
    .withMessage("Support email is required")
    .isEmail()
    .withMessage("Invalid email address"),

  body("address")
    .trim()
    .notEmpty()
    .withMessage("Address is required"),

  body("phoneNumber")
    .notEmpty()
    .withMessage("Phone number is required")
    .isMobilePhone()
    .withMessage("Invalid phone number"),

  body("alternateNumber")
    .optional()
    .isMobilePhone()
    .withMessage("Invalid alternate phone number"),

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
