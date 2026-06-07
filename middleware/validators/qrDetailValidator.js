import { body, validationResult } from "express-validator";
import mongoose from "mongoose";

export const validatePlantDetails = [
  // plant (ObjectId)
  body("plant")
    .optional()
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid plant ID format"),

  // scientificName
  body("scientificName")
    .optional()
    .isString()
    .withMessage("Scientific name must be a string")
    .trim(),

  // specialty
  body("specialty")
    .notEmpty()
    .withMessage("Specialty is required")
    .isString()
    .withMessage("Specialty must be a string")
    .trim(),

  // careInfo
  body("careInfo")
    .optional()
    .isObject()
    .withMessage("careInfo must be an object"),

  body("careInfo.waterFrequency")
    .optional()
    .isString()
    .withMessage("Water frequency must be a string"),

  body("careInfo.sunlight")
    .optional()
    .isString()
    .withMessage("Sunlight info must be a string"),

  body("careInfo.temperatureRange")
    .optional()
    .isString()
    .withMessage("Temperature range must be a string"),

  body("careInfo.humidityLevel")
    .optional()
    .isString()
    .withMessage("Humidity level must be a string"),

  body("careInfo.soilType")
    .optional()
    .isString()
    .withMessage("Soil type must be a string"),

  body("careInfo.fertilizer")
    .optional()
    .isString()
    .withMessage("Fertilizer info must be a string"),

  body("careInfo.repottingFrequency")
    .optional()
    .isString()
    .withMessage("Repotting frequency must be a string"),

  body("careInfo.pestControlTips")
    .optional()
    .isString()
    .withMessage("Pest control tips must be a string"),

  body("careInfo.toxicity")
    .optional()
    .isBoolean()
    .withMessage("Toxicity must be a boolean"),

  // growthTips
  body("growthTips")
    .optional()
    .isString()
    .withMessage("Growth tips must be a string"),

  // bloomSeason
  body("bloomSeason")
    .optional()
    .isString()
    .withMessage("Bloom season must be a string"),

  // origin
  body("origin")
    .optional()
    .isString()
    .withMessage("Origin must be a string"),

  // potRecommendation
  body("potRecommendation")
    .optional()
    .isString()
    .withMessage("Pot recommendation must be a string"),

  // createdBy
  body("createdBy")
    .optional()
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid createdBy ID format"),

  // updatedBy
  body("updatedBy")
    .optional()
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid updatedBy ID format"),

  // Final error handler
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
