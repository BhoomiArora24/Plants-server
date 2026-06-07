import colorCategoryModel from "../../models/product/subSubCategory.product.js";

// Add new color category
export const addColorCategory = async (req, res, next) => {
  try {
    const userId = req?.user?.id;
    const { subCategoryId, colorCategoryName } = req?.body  || {};

    if (!subCategoryId || !colorCategoryName?.trim()) {
      return res.status(400).json({ success: false, message: "Subcategory ID and color category name are required" });
    }

    const newColorCategory = new colorCategoryModel({
      subCategoryId,
      colorCategoryName: colorCategoryName.trim(),
      createdBy: userId
    });

    let data=await newColorCategory.save();
    data=data.populate("subCategoryId","subCategoryName")

    return res.status(201).json({
      success: true,
      message: "Color category created successfully",
      data: data
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Edit color category
export const editColorCategory = async (req, res, next) => {
  try {
    const userId = req?.user?.id;
    const { colorCategoryId, colorCategoryName } = req?.body || {};

    if (!colorCategoryId || !colorCategoryName?.trim()) {
      return res.status(400).json({ success: false, message: "Color category ID and name are required" });
    }

    let updated = await colorCategoryModel.findByIdAndUpdate(
      colorCategoryId,
      { colorCategoryName: colorCategoryName.trim(), updatedBy: userId },
      { new: true }
    );

    if (!updated) {
      return res.status(401).json({ success: false, message: "Color category not found" });
    }
    updated=updated.populate("subCategoryId","subCategoryName")
    return res.status(200).json({
      success: true,
      message: "Color category updated successfully",
      data: updated
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Delete color category
export const deleteColorCategory = async (req, res, next) => {
  try {
    const { colorCategoryId } = req?.params;

    const deleted = await colorCategoryModel.findByIdAndDelete(colorCategoryId);

    if (!deleted) {
      return res.status(401).json({ success: false, message: "Color category not found" });
    }

    return res.status(200).json({ success: true, message: "Color category deleted successfully" });
    
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Get all color categories
export const getAllColorCategories = async (req, res, next) => {
  try {
    const categories = await colorCategoryModel
      .find({})
      .populate("subCategoryId", "subCategoryName")

    return res.status(200).json({ success: true, data: categories });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Get color category by ID
export const getColorCategoryById = async (req, res, next) => {
  try {
    const { colorCategoryId } = req?.params;

    if (!colorCategoryId) {
      return res.status(400).json({ success: false, message: "Color category ID is required" });
    }

    const category = await colorCategoryModel
      .findById(colorCategoryId)
      .populate("subCategoryId", "subCategoryName")
      .populate("createdBy", "name email")
      .populate("updatedBy", "name email");

    if (!category) {
      return res.status(401).json({ success: false, message: "Color category not found" });
    }

    return res.status(200).json({ success: true, data: category });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
