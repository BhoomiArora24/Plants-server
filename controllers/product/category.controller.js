import categoryModel from "../../models/product/category.product.js";
import { BadRequestError, NotFoundError, ValidationError } from "../../utils/customError.js";


// Add new category
export const addCategory = async (req, res, next) => {
  try {
    const userId = req?.user?.id;
    const { category } = req?.body || {};

    const existing = await categoryModel.findOne({ category: category.trim() });

    if (existing) {
      throw new ConflictError("Category already exists" )
    }

    const newCategory = new categoryModel({ 
      category: category?.trim(),
      createdBy: userId
    });
    
    await newCategory.save();
  
    return res.status(201).json({ success: true, message: "Category created", data: newCategory });
  } catch (error) {
    next(error)
  }
};

// Delete category
export const deleteCategory = async (req, res, next) => {
  try {
    const { categoryId } = req?.params || {};

    const deleted = await categoryModel.findByIdAndDelete(categoryId);

    if (!deleted) {
      throw new NotFoundError("Category not found")
    }

    return res.status(200).json({ success: true, message: "Category deleted" });
  } catch (error) {
    next(error);
  }
};

// Edit category
export const editCategory = async (req, res, next) => {
  try {
    const userId=req?.user?.id;
    const {  category } = req?.body || {};
    const { categoryId } = req?.params || {};

    if (!categoryId || !category?.trim()) {
      throw new ValidationError("Category ID and name are required")
    }

    const updated = await categoryModel.findByIdAndUpdate(
      categoryId,
      { category: category.trim(), updatedBy: userId },
      { new: true }
    );

    if (!updated) {
      throw new NotFoundError("Category not found" )
    }

    return res.status(200).json({ success: true, message: "Category updated", data: updated });
  } catch (error) {
   next(error)
  }
};

// Get all categories
export const getAllCategories = async (req, res, next) => {
  try {
    const categories = await categoryModel.find({});
    return res.status(200).json({ success: true, data: categories });
  } catch (error) {
    next(error)
  }
};

// Get single category by ID
export const getCategoryById = async (req, res, next) => {
  try {
    const { categoryId } = req?.params;
    if (!categoryId) {
      throw new BadRequestError("Category ID is required")
    }

    const category = await categoryModel.findById(categoryId);
    if (!category) {
      throw new NotFoundError("Category not found")
    }

    return res.status(200).json({ success: true, data: category });
  } catch (error) {
    next(error)
  }
};
