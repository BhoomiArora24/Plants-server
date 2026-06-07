import express from "express";
import {
  addColorCategory,
  editColorCategory,
  deleteColorCategory,
  getAllColorCategories,
  getColorCategoryById
} from "../../controllers/product/colorCategory.controller.js";

const colorCategoryRouter = express.Router();

// Add new color category
colorCategoryRouter.post("/add", addColorCategory);

// Edit color category
colorCategoryRouter.put("/edit", editColorCategory);

// Delete color category by ID
colorCategoryRouter.delete("/:colorCategoryId", deleteColorCategory);

// Get all color categories
colorCategoryRouter.get("/get-all", getAllColorCategories);

// Get single color category by ID
colorCategoryRouter.get("/:colorCategoryId", getColorCategoryById);

export default colorCategoryRouter;
