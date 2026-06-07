import express from "express";
import {
  addSubCategory,
  getAllSubCategories,
  updateSubCategory,
  deleteSubCategory,
  getSubCategoryByCategory,
  getSubCategoriesWithOneItemByCategory,
} from "../../controllers/product/subCategory.controller.js"
import authAdmin from "../../middleware/authAdmin.js";
import { validateEditSubCategory, validateSubCategory } from "../../middleware/validators/subCategoryValidator.js";

const subCategoryRouter = express.Router();

// Add a new subcategory
subCategoryRouter.post("/add",authAdmin,validateSubCategory, addSubCategory);

// Get all subcategories
subCategoryRouter.get("/get-all", getAllSubCategories);

// Update subcategory
subCategoryRouter.put("/:id",authAdmin,validateEditSubCategory, updateSubCategory);

// Delete subcategory
subCategoryRouter.delete("/:categoryId",authAdmin, deleteSubCategory);

subCategoryRouter.get("/get-subCategories/:categoryId",getSubCategoryByCategory)

subCategoryRouter.get('/get-subImg/:categoryId',getSubCategoriesWithOneItemByCategory)

export default subCategoryRouter;
