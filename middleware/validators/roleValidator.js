import { body, validationResult } from "express-validator";

export const roleValidator = [
  body("role")
    .trim()
    .notEmpty()
    .withMessage("Email is required"),
   body("description")
   .trim()
   .notEmpty()
   .withMessage("Description not found"),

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
