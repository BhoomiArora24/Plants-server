import subCategoryModel from "../../models/product/subCategoy.product.js";
import categoryModel from "../../models/product/category.product.js";
import itemModel from "../../models/product/item.product.js";
import { ConflictError, NotFoundError, ValidationError } from "../../utils/customError.js";

// Add SubCategory
export const addSubCategory = async (req, res, next) => {
  try {
    const { categoryId, subCategoryName } = req?.body || {};
    const userId = req?.user?._id;

    if (!categoryId || !subCategoryName) {
      throw new ValidationError("CategoryId and SubCategoryName are required")
    }

    const categoryExists = await categoryModel.findById(categoryId).lean();
    if (!categoryExists) {
      throw new NotFoundError("Category not found")
    }

    let subCategoryDoc = await subCategoryModel.findOne({ categoryId });

    if (subCategoryDoc) {
      if (subCategoryDoc.subCategoryName?.includes(subCategoryName)) {
        throw new ConflictError("Subcategory already exists")
      }

      subCategoryDoc?.subCategoryName?.push(subCategoryName);
      subCategoryDoc.updatedBy = userId;
      const updated = await subCategoryDoc.save();

      return res.status(200).json({ success: true, data: updated });
    }

    const newSubCategory = new subCategoryModel({
      categoryId,
      subCategoryName: [subCategoryName],
      createdBy: userId,
      updatedBy: userId,
    });

    const saved = await newSubCategory.save();
    res.status(201).json({ success: true, data: saved });

  } catch (error) {
    next(error)
  }
};


// Get All SubCategories
export const getAllSubCategories = async (req, res, next) => {
  try {
    const subCategories = await subCategoryModel
      .find()
      .populate("categoryId", "category");

    res.status(200).json({ success: true, data: subCategories });
  } catch (error) {
   next()
  }
};


// Get SubCategory by CategoryId
export const getSubCategoryByCategory = async (req, res, next) => {
  try {
    const { categoryId } = req?.params;
    if (!categoryId) throw new ValidationError( "Missing category ID")

    const subCategories = await subCategoryModel
      .findOne({ categoryId })
      .populate("categoryId", "category")
      .lean();

    res.status(200).json({ success: true, data: subCategories });
  } catch (error) {
    next(error)
  }
};


// Update SubCategory (rename inside array)
export const updateSubCategory = async (req, res, next) => {
  try {
    const { categoryId, oldSubCategoryName, newSubCategoryName } = req?.body || {};
    const userId = req?.user?._id;

    if (!categoryId || !oldSubCategoryName || !newSubCategoryName) {
      throw new ValidationError("categoryId, oldSubCategoryName, and newSubCategoryName are required")
    }

    const categoryExists = await categoryModel.findById(categoryId).lean();
    if (!categoryExists) {
      throw new NotFoundError("Category not found" )
    }

    const subCategoryDoc = await subCategoryModel.findOne({ categoryId });
    if (!subCategoryDoc) {
      throw new NotFoundError("No subcategories found for this category")
    }

    if (!subCategoryDoc.subCategoryName?.includes(oldSubCategoryName)) {
      throw new  NotFoundError("Old subcategory not found" )
    }

    if (subCategoryDoc.subCategoryName?.includes(newSubCategoryName)) {
       throw new ConflictError("New subcategory already exists")
    }

    const updatedDoc = await subCategoryModel.findOneAndUpdate(
      { categoryId, "subCategoryName": oldSubCategoryName },
      {
        $set: {
          "subCategoryName.$": newSubCategoryName,
          updatedBy: userId
        }
      },
      { new: true }
    ).populate("categoryId", "category");

    return res.status(200).json({ success: true, msg: "Subcategory updated successfully", data: updatedDoc });
  } catch (error) {
    next(error)
  }
};


// Delete SubCategory (remove one from array)
export const deleteSubCategory = async (req, res, next) => {
  try {
    const {categoryId}=req?.params;
    const { subCategoryName } = req?.body || {};
    const userId = req?.user?._id;

    if (!categoryId || !subCategoryName) {
      throw new ValidationError("categoryId and subCategoryName are required")
    }

    const subCategoryDoc = await subCategoryModel.findOne({ categoryId });
    if (!subCategoryDoc) {
      throw new NotFoundError("No subcategories found for this category")
    }

    if (!subCategoryDoc.subCategoryName?.includes(subCategoryName)) {
      throw new NotFoundError("Subcategory not found");
    }

    const updatedDoc = await subCategoryModel.findOneAndUpdate(
      { categoryId },
      {
        $pull: { subCategoryName: subCategoryName },
        $set: { updatedBy: userId }
      },
      { new: true }
    ).populate("categoryId", "category");

    return res.status(200).json({ success: true, msg: "Subcategory deleted successfully", data: updatedDoc });
  } catch (error) {
    next(error)
  }
};
export const getSubCategoriesWithOneItemByCategory = async (req, res, next) => {
  try {
    const { categoryId } = req.params;

    if (!categoryId) {
     throw new ValidationError("Missing category ID")
    }

    //  Get all subcategories linked to this category
    const subCategories = await subCategoryModel
      .find({ categoryId })
      .populate("categoryId", "category")
      .lean();

    if (!subCategories?.length) {
      throw new NotFoundError("No subcategories found for this category")
    }

    //  For each subcategoryName (array), fetch one item having any of those names
    const results = await Promise.all(
      subCategories.flatMap(async (subCat) => {
        const promises = subCat.subCategoryName.map(async (name) => {
          const item = await itemModel
            .findOne({ subCategory: { $in: [name] } }) // match any subcategory name
            .select("name bannerImg")
            .lean();

          return {
            _id: subCat._id,
            category: subCat.categoryId?.category || null,
            subCategory: name,
            itemBanner: item?.bannerImg?.[0] || null,
            itemDetails: item || null,
          };
        });

        return Promise.all(promises);
      })
    );

    // Flatten results because of nested arrays
    const flatResults = results.flat();

    res.status(200).json({
      success: true,
      category: subCategories[0].categoryId?.category || null,
      data: flatResults,
    });
  } catch (error) {
    next(error)
  }
};