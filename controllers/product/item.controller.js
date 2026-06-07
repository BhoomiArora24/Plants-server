import mongoose from "mongoose";
import XLSX from "xlsx";
import fs from "fs";
import itemModel from "../../models/product/item.product.js";
import subCategoryModel from "../../models/product/subCategoy.product.js";
import { generateQrForPlant } from "../../utils/qrcodeGenrater.js";
import { uploadToCloudinary } from "../../helpers/cloudinary.helper.js";
import { BadRequestError, NotFoundError } from "../../utils/customError.js";
import { checkAndSendStockAlerts } from "../../services/stockAlert.service.js";
import plantModel from "../../models/product/plant.product.js";

//add item
export const addItem = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const userId = req?.user?.id;
    const {
      category,
      subCategory,
      name,
      description,
      tag,
      offerPrice,
      sellingPrice,
      stock,
      variants,
      shippingInfo,
    } = req?.body ?? {};

    // Upload all file sets (Cloudinary)
    const bannerImgs = await uploadToCloudinary(req?.files?.banner);
    const variantImgs = await uploadToCloudinary(req?.files?.variantImg);
    const colorImgs = await uploadToCloudinary(req?.files?.colorImg);

    // Validate category + subCategory mapping
    const subCatDoc = await subCategoryModel
      .findOne({
        subCategoryName: {
          $in: Array.isArray(subCategory) ? subCategory : [subCategory],
        },
      })
      .populate("categoryId", "category");

    if (!subCatDoc || category !== subCatDoc?.categoryId?.category) {
      throw new BadRequestError("Invalid subCategory or mismatched category")
    }

    // Parse variants
    const parsedVariants =
      typeof variants === "string" ? JSON.parse(variants) : variants || [];

    // Attach variant images & their color images
    let colorImageIndex = 0;
    parsedVariants.forEach((variant, i) => {
      // Attach variant image (if provided)
      variant.variantImg = variantImgs[i] ?? null;

      // Attach color images (per variant)
      if (variant.availableColors?.length > 0) {
        variant.availableColors.forEach((color, j) => {
          color.image = colorImgs[colorImageIndex] ?? null;
          colorImageIndex++;
        });
      }
    });

    // Compute total stock from variant colors
    let totalStock = 0;
    parsedVariants.forEach((variant) => {
      variant.availableColors?.forEach((color) => {
        totalStock += color.stock || 0;
      });
    });

    // Fallback: use manual stock if variants are empty
    if (parsedVariants.length === 0 && stock) {
      totalStock = Number(stock);
    }

    // Parse shipping info only if no variants exist
    let parsedShippingInfo = null;
    if (!parsedVariants?.length && shippingInfo) {
      parsedShippingInfo =
        typeof shippingInfo === "string"
          ? JSON.parse(shippingInfo)
          : shippingInfo;
    }

    // Create new item document
    const newItem = new itemModel({
      category,
      subCategory: Array.isArray(subCategory) ? subCategory : [subCategory],
      name,
      description: Array.isArray(description) ? description : [description],
      tag:tag,
      offerPrice: offerPrice ? Number(offerPrice) : undefined,
      sellingPrice: sellingPrice ? Number(sellingPrice) : undefined,
      bannerImg: bannerImgs,
      stock: totalStock,
      variants: parsedVariants,
      shippingInfo: parsedShippingInfo ?? undefined,
      createdBy: userId,
    });

    await newItem.save({ session });

    // Generate plant QR if category is "plant"
    let qrDoc = null;
    if (newItem?.category?.toLowerCase() === "plant") {
      qrDoc = await generateQrForPlant(newItem._id);
    }

    await session.commitTransaction();
    session.endSession();

    return res.status(201).json({
      success: true,
      message: "Item added successfully.",
      item: newItem,
      qrDoc,
    });
  } catch (error) {
      console.error("Add Item Error:", error);
      await session.abortTransaction();
      session.endSession();
      next(error)
  }
};

//  EDIT ITEM CONTROLLER
export const editItem = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    console.log("hello edit")
    const { itemId } = req?.params ?? {};
    const userId = req?.user?.id;

    const {
      category,
      subCategory,
      name,
      description,
      stock,
      tag,
      offerPrice,
      sellingPrice,
      existingBanner,
      variants,
      shippingInfo,
    } = req?.body ?? {};

    const oldItem = await itemModel.findById(itemId);
    if (!oldItem) throw new NotFoundError("Item not found.");

    const oldStock = oldItem.stock;

    // ---------- CATEGORY VALIDATION ----------
    const subCatDoc = await subCategoryModel
      .findOne({
        subCategoryName: {
          $in: Array.isArray(subCategory) ? subCategory : [subCategory],
        },
      })
      .populate("categoryId", "category");

    if (!subCatDoc || category !== subCatDoc?.categoryId?.category) {
      throw new BadRequestError(
        "Invalid subCategory or mismatched category."
      );
    }

    // ---------- IMAGE UPLOAD ----------
    const newBannerImgs = await uploadToCloudinary(req?.files?.banner);
    const variantImgs = await uploadToCloudinary(req?.files?.variantImg);
    const colorImgs = await uploadToCloudinary(req?.files?.colorImg);

    const allBannerImgs = [
      ...(existingBanner ? JSON.parse(existingBanner) : []),
      ...newBannerImgs,
    ];

    // ---------- PARSE VARIANTS ----------
    const parsedVariants =
      typeof variants === "string" ? JSON.parse(variants) : variants || [];

    // ---------- MAP VARIANT + COLOR IMAGES ----------
    let colorImageIndex = 0;

    parsedVariants.forEach((variant, i) => {
      variant.variantImg = variantImgs[i] ?? variant.variantImg ?? null;

      if (variant.availableColors?.length > 0) {
        variant.availableColors.forEach((color) => {
          color.image = colorImgs[colorImageIndex] ?? color.image ?? null;
          colorImageIndex++;
        });
      }
    });

    // ---------- CALCULATE TOTAL STOCK ----------
    let totalStock = 0;

    parsedVariants.forEach((variant) => {
      variant.availableColors?.forEach((color) => {
        totalStock += color.stock || 0;
      });
    });

    if (parsedVariants.length === 0 && stock) {
      totalStock = Number(stock);
    }

    // ---------- PARSE SHIPPING INFO ----------
    let parsedShippingInfo = null;
    if (!parsedVariants?.length && shippingInfo) {
      parsedShippingInfo =
        typeof shippingInfo === "string"
          ? JSON.parse(shippingInfo)
          : shippingInfo;
    }

    // ---------- UPDATE ITEM ----------
    const updatedItem = await itemModel.findByIdAndUpdate(
      itemId,
      {
        category,
        subCategory: Array.isArray(subCategory)
          ? subCategory
          : [subCategory],
        name,
        description: Array.isArray(description)
          ? description
          : [description],
          tag:tag,
        sellingPrice: sellingPrice ? Number(sellingPrice) : undefined,
        offerPrice: offerPrice ? Number(offerPrice) : undefined,
        stock: totalStock,
        variants: parsedVariants,
        bannerImg: allBannerImgs,
        shippingInfo: parsedShippingInfo ?? undefined,
        updatedBy: userId,
      },
      { new: true, runValidators: true, session }
    );

    if (!updatedItem) {
      throw new NotFoundError("Item not found.");
    }

    await session.commitTransaction();
    session.endSession();

    const newStock = updatedItem.stock;

    if (oldStock === 0 && newStock > 0) {
      checkAndSendStockAlerts(itemId); 
    }

    return res.status(200).json({
      success: true,
      message: "Item updated successfully.",
      item: updatedItem,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Edit Item Error:", error);
    next(error);
  }
};

//  GET ALL ITEMS
export const getAllItem = async (req, res, next) => {
  try {
    const page = parseInt(req?.query?.page ?? 1, 10);
    const limit = Math.min(parseInt(req?.query?.limit ?? 10, 10), 50);
    const skip = (page - 1) * limit;

    const items = await itemModel.find({}).skip(skip).limit(limit).lean();

    const total = await itemModel.countDocuments();
    return res.status(200).json({
      success: true,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      items,
    });
  } catch (error) {
    next(error)
  }
};

// GET ITEM BY ID
export const getItemById = async (req, res, next) => {
  try {
    const { itemId } = req?.params ?? {};
    if (!itemId)throw new BadRequestError("Item ID required")

    const item = await itemModel.findById(itemId).lean();
    if (!item)throw new NotFoundError("Item not found.")

    return res.status(200).json({ success: true, item });
  } catch (error) {
    next(error)
  }
};

// DELETE ITEM
export const deleteItem = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { itemId } = req?.params ?? {};
    const userId = req?.user?.id;

    const deletedItem = await itemModel.findByIdAndDelete(itemId, { session });
    if (!deletedItem) {
      await session.abortTransaction();
      throw new NotFoundError("Item not found.")
    }

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({
      success: true,
      message: "Item deleted successfully.",
      deletedItem,
      deletedBy: userId,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error)
  }
};

export const filterItemsAndPlants = async (req, res, next) => {
  try {
    const {
      category,
      subCategory,
      minPrice = 0,
      maxPrice = Number.MAX_SAFE_INTEGER,
      sort = "asc",
      page = 1,
      limit = 10,
    } = req.query;

    const min = Number(minPrice);
    const max = Number(maxPrice);
    const currentPage = Math.max(Number(page), 1);
    const parsedLimit = Math.min(Number(limit), 50);
    const skip = (currentPage - 1) * parsedLimit;
    const sortOrder = sort === "desc" ? -1 : 1;

    const categories = category
      ? category.split(",").map(c => c.trim().toLowerCase())
      : [];

    let results = [];

    // ================= ITEMS =================
    const itemQuery = {};

    if (categories.length) {
      itemQuery.category = {
        $in: categories.map(c => new RegExp(`^${c}$`, "i")),
      };
    }

    if (subCategory) {
      itemQuery.subCategory = {
        $elemMatch: {
          $regex: `^${subCategory}$`,
          $options: "i",
        },
      };
    }

    let items = await itemModel.find(itemQuery).lean();

    items = items
      .map(item => {
        const price = Number(
          item.variants?.[0]?.offerPrice ??
          item.variants?.[0]?.sellingPrice ??
          item.offerPrice ??
          item.sellingPrice ??
          0
        );

        return { ...item, price };
      })
      .filter(item => item.price >= min && item.price <= max)
      .map(item => ({
        source: "itemModel",
        type: item.category?.toLowerCase() === "plant" ? "plant-item" : "item",
        ...item,
      }));

    results.push(...items);

    // ================= PLANTS =================
    if (!categories.length || categories.includes("plant")) {
      let plants = await plantModel
        .find({ isActive: true })
        .populate("plantId") // IMPORTANT
        .populate({
          path: "availableSizes.potsList.potId",
          model: "item",
        })
        .lean();

      plants = plants
        .filter(plant => {
          // 🔴 FILTER BY SUBCATEGORY THROUGH plantId
          if (subCategory) {
            return plant.plantId?.subCategory?.some(
              sc => sc.toLowerCase() === subCategory.toLowerCase()
            );
          }
          return true;
        })
        .map(plant => {
          const prices = [];

          plant.availableSizes?.forEach(size => {
            size.potsList?.forEach(pot => {
              if (pot.offerPrice) prices.push(pot.offerPrice);
            });
          });

          if (!prices.length) return null;

          plant.minPrice = Math.min(...prices);
          return plant;
        })
        .filter(
          plant =>
            plant &&
            plant.minPrice >= min &&
            plant.minPrice <= max
        )
        .map(plant => ({
          source: "plantModel",
          type: "plant",
          price: plant.minPrice,
          ...plant,
        }));

      results.push(...plants);
    }

    // ================= SORT & PAGINATION =================
    results.sort((a, b) => sortOrder * (a.price - b.price));

    const total = results.length;
    const paginatedResults = results.slice(skip, skip + parsedLimit);

    if (!paginatedResults.length) {
      return res.status(404).json({
        success: false,
        message: "No data found for given filters",
      });
    }

    return res.status(200).json({
      success: true,
      page: currentPage,
      limit: parsedLimit,
      total,
      totalPages: Math.ceil(total / parsedLimit),
      count: paginatedResults.length,
      data: paginatedResults,
    });
  } catch (error) {
    next(error);
  }
};








export const bulkUpdateItemsFromExcel = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    if (!req.file) {
      throw new BadRequestError("Excel file is required");
    }

    //  Read Excel
    const workbook = XLSX.readFile(req.file.path);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet);

    if (!rows.length) {
      throw new BadRequestError("Excel file is empty");
    }

    for (const row of rows) {
      const {
        itemId,
        action,
        variantName,
        color,
        stock,
        sellingPrice,
        offerPrice,
      } = row;

      if (!itemId || !action) continue;

      const item = await itemModel.findById(itemId).session(session);
      if (!item) continue;

      switch (action) {
        // UPDATE TOTAL STOCK
        case "UPDATE_STOCK":
          item.stock = Number(stock) || item.stock;
          break;

        // ADD NEW VARIANT
        case "ADD_VARIANT":
          if (!variantName) break;

          const variantExists = item.variants.some(
            (v) => v.name === variantName
          );

          if (!variantExists) {
            item.variants.push({
              name: variantName,
              availableColors: color
                ? [{ color, stock: Number(stock) || 0 }]
                : [],
            });
          }
          break;

        //  UPDATE COLOR STOCK
        case "UPDATE_COLOR_STOCK":
          const variant = item.variants.find(
            (v) => v.name === variantName
          );
          if (!variant) break;

          const colorObj = variant.availableColors.find(
            (c) => c.color === color
          );

          if (colorObj) {
            colorObj.stock = Number(stock) || colorObj.stock;
          }
          break;

        //  DELETE VARIANT
        case "DELETE_VARIANT":
          item.variants = item.variants.filter(
            (v) => v.name !== variantName
          );
          break;

        // PRICE UPDATE
        case "UPDATE_PRICE":
          if (sellingPrice)
            item.sellingPrice = Number(sellingPrice);
          if (offerPrice)
            item.offerPrice = Number(offerPrice);
          break;

        default:
          break;
      }

      // Recalculate total stock
      let totalStock = 0;
      item.variants.forEach((v) => {
        v.availableColors.forEach((c) => {
          totalStock += c.stock || 0;
        });
      });

      if (item.variants.length) {
        item.stock = totalStock;
      }

      await item.save({ session });
    }

    await session.commitTransaction();
    session.endSession();

    fs.unlinkSync(req.file.path);

    return res.status(200).json({
      success: true,
      message: "Bulk item update completed successfully",
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};