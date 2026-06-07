import { body, validationResult } from "express-validator";

// Validation rules for adding an employee
export const validateEmployee = [
  body("name")
    .notEmpty().withMessage("Name is required")
    .isLength({ min: 2 }).withMessage("Name must be at least 2 characters"),

  body("email")
    .notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Invalid email format"),

  body("password")
    .notEmpty().withMessage("Password is required")
    .isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),

  body("joiningDate")
    .notEmpty().withMessage("Joining date is required")
    .isISO8601().withMessage("Invalid date format (use YYYY-MM-DD)"),

  body("gender")
    .notEmpty().withMessage("Gender is required")
    .isIn(["Male", "Female", "Other"]).withMessage("Invalid gender"),

  body("qualification")
    .notEmpty().withMessage("Qualification is required"),

  body("designation")
    .notEmpty().withMessage("Designation is required"),
];

// Middleware to handle validation result
export const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map(err => ({ field: err.path, msg: err.msg }))
    });
  }
  next();
};
