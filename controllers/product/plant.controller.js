import plantModel from "../../models/product/plant.product.js";
import itemModel from "../../models/product/item.product.js";
import { v2 as cloudinary } from "cloudinary";
import mongoose from "mongoose";
import { BadRequestError, ConflictError, NotFoundError, ValidationError } from "../../utils/customError.js";

export const addPlant = async (req, res, next) => {
  try {
    const { plantId, availableSizes } = req?.body ?? {};
    const createdBy = req?.user?._id || req?.user?.id;

    console.log(typeof availableSizes);

    // Ensure the referenced item (plant) exists
    const plantItem = await itemModel.findById(plantId);
    if (!plantItem) {
      throw new NotFoundError("No item found for the provided plantId.")
    }
    const plantAvilable = await plantModel.findOne({plantId:plantId})
    if(plantAvilable){
      throw new ConflictError("Plant is already avilable")
    }
    // Parse availableSizes (accepts JSON string or object)
    let parsedSizes;
    try {
      parsedSizes =
        typeof availableSizes === "string"
          ? JSON.parse(availableSizes)
          : availableSizes;

      if (!Array.isArray(parsedSizes) || parsedSizes.length === 0) {
        throw new ValidationError("availableSizes must be a non-empty array.")
      }
    } catch (err) {
      throw new ValidationError("Invalid availableSizes JSON format.")
    }

    // Handle Cloudinary uploads (for imageWithPlant files)
    const files = req.files || [];
    const uploadMap = {};

    for (const file of files) {
      try {
        const result = await cloudinary.uploader.upload(file.path, {
          folder: "plants/colors",
          resource_type: "image",
        });
        uploadMap[file.originalname] = result.secure_url;
      } catch (err) {
        console.error("Cloudinary Upload Failed:", err.message);
        return res.status(500).json({
          success: false,
          message: `Image upload failed for ${file.originalname}`,
        });
      }
    }

    // Validate and replace uploaded image URLs
    for (const size of parsedSizes) {
      if (!size?.potsList?.length)
        throw new BadRequestError("Each size must have at least one pot.");

      for (const pot of size.potsList) {
        if (!mongoose.Types.ObjectId.isValid(pot.potId)) {
          throw new BadRequestError(`Invalid potId in size: ${size.size}`);
        }

        if (!pot?.availableColors?.length)
          throw new BadRequestError("Each pot must have at least one available color.");

        for (const color of pot.availableColors) {
          if (!color.color || !color.imageWithPlant)
            throw new BadRequestError(
              "Each color entry must include both 'color' and 'imageWithPlant'."
            );

          // Replace local filenames with Cloudinary URLs if uploaded
          if (uploadMap[color.imageWithPlant]) {
            color.imageWithPlant = uploadMap[color.imageWithPlant];
          }
        }
      }
    }

    // Create new plant configuration
    const newPlant = await plantModel.create({
      plantId,
      availableSizes: parsedSizes,
      createdBy,
    });

    return res.status(201).json({
      success: true,
      message: "Plant configuration created successfully.",
      plant: newPlant,
    });
  } catch (error) {
      next(error)
  }
};


export const editPlant = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { availableSizes, isActive } = req?.body ?? {};
    const updatedBy = req?.user?._id || req?.user?.id;

    // Validate plant existence
    const existingPlant = await plantModel.findById(id);
    if (!existingPlant) {
      throw new NotFoundError("Plant not found.")
    }

    // Parse availableSizes (may come as JSON string or object)
    let parsedSizes;
    try {
      parsedSizes =
        typeof availableSizes === "string"
          ? JSON.parse(availableSizes)
          : availableSizes;

      if (parsedSizes && !Array.isArray(parsedSizes)) {
        throw new ValidationError("availableSizes must be an array.")
      }
    } catch (err) {
      throw new BadRequestError("Invalid availableSizes JSON format.")
    }

    // Handle Cloudinary uploads
    const files = req.files || [];
    const uploadMap = {};

    for (const file of files) {
      try {
        const result = await cloudinary.uploader.upload(file.path, {
          folder: "plants/colors",
          resource_type: "image",
        });
        uploadMap[file.originalname] = result.secure_url;
      } catch (err) {
        console.error("Cloudinary Upload Failed:", err.message);
        return res.status(500).json({
          success: false,
          message: `Image upload failed for ${file.originalname}`,
        });
      }
    }

    // Validate and replace image paths in parsedSizes
    if (parsedSizes?.length) {
      for (const size of parsedSizes) {
        if (!size?.potsList?.length)
          throw new BadRequestError("Each size must have at least one pot.");

        for (const pot of size.potsList) {
          if (!mongoose.Types.ObjectId.isValid(pot.potId)) {
            throw new BadRequestError(`Invalid potId in size: ${size.size}`);
          }

          if (!pot?.availableColors?.length)
            throw new BadRequestError(
              `Each pot must have at least one available color in size: ${size.size}`
            );

          for (const color of pot.availableColors) {
            if (!color.color || !color.imageWithPlant)
              throw new BadRequestError(
                "Each color entry must include both 'color' and 'imageWithPlant'."
              );

            // Replace local filenames with Cloudinary URLs if uploaded
            if (uploadMap[color.imageWithPlant]) {
              color.imageWithPlant = uploadMap[color.imageWithPlant];
            }
          }
        }
      }
    }

    // Update only the provided fields
    if (parsedSizes) {
      existingPlant.availableSizes = parsedSizes;
    }

    if (typeof isActive === "boolean") {
      existingPlant.isActive = isActive;
    }

    existingPlant.updatedBy = updatedBy;

    await existingPlant.save();

    return res.status(200).json({
      success: true,
      message: "Plant configuration updated successfully.",
      plant: existingPlant,
    });
  } catch (error) {
    next(error)
  }
};



export const getAllPlants = async (req, res, next) => {
  try {
    // Pagination parameters
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const totalPlants = await plantModel.countDocuments();

    const plants = await plantModel
      .find()
       .populate({
        path: "plantId"
      })
      .populate({
        path: "availableSizes.potsList.potId"
      })
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      currentPage: page,
      totalPages: Math.ceil(totalPlants / limit),
      totalPlants,
      count: plants.length,
      plants,
    });
  } catch (error) {
    next(error)
  }
};


//  Get Plant By ID

export const getPlantById = async (req, res, next) => {
  try {
    const { id } = req.params;
    console.log(id)

    const plant = await plantModel
      .findById(id)
      .populate({
        path: "plantId"
      })
      .populate({
        path: "availableSizes.potsList.potId"
      });

    if (!plant)throw new NotFoundError("Plant not found.")
    res.status(200).json({ success: true, plant });
  } catch (error) {
    next(error)
  }
};


// Delete Plant
export const deletePlant = async (req, res, next) => {
  try {
    const { plantId} = req.params;
 

    const deleted = await plantModel.findByIdAndDelete(plantId);
    if (!deleted) throw new NotFoundError("Plant not found.")

    res.status(200).json({ success: true, message: "Plant deleted successfully." });
  } catch (error) {
    next(error)
  }
};
export const filterPlantWithPot = async (req, res, next) => {
  try {
    let { subCategory, minPrice, maxPrice, sort, limit, page } = req.query;

    minPrice = Number(minPrice) || 0;
    maxPrice = Number(maxPrice) || 999999;
    limit = Number(limit) > 0 ? Number(limit) : 10;
    page = Number(page) > 0 ? Number(page) : 1;
    const skip = (page - 1) * limit;

    const pipeline = [
      // Lookup base plant (main item)
      {
        $lookup: {
          from: "items",
          localField: "plantId",
          foreignField: "_id",
          as: "plantInfo",
        },
      },
      { $unwind: "$plantInfo" },

      // Unwind sizes and pots
      { $unwind: "$availableSizes" },
      { $unwind: "$availableSizes.potsList" },

      // Lookup pot details
      {
        $lookup: {
          from: "items",
          localField: "availableSizes.potsList.potId",
          foreignField: "_id",
          as: "potDetails",
        },
      },
      { $unwind: "$potDetails" },

      // Add computed price field
      {
        $addFields: {
          defaultPrice: "$availableSizes.potsList.priceWithPot",
        },
      },

      // Apply filters
      {
        $match: {
          ...(subCategory ? { "plantInfo.subCategory": subCategory } : {}),
          defaultPrice: { $gte: minPrice, $lte: maxPrice },
        },
      },

      // Sorting
      ...(sort
        ? [
            {
              $sort: {
                defaultPrice: sort === "asc" ? 1 : -1,
              },
            },
          ]
        : []),

      // Pagination
      { $skip: skip },
      { $limit: limit },

      // Final projection
      {
        $project: {
          _id: 1,
          defaultPrice: 1,
          "plantInfo._id": 1,
          "plantInfo.name": 1,
          "plantInfo.subCategory": 1,
          "plantInfo.images": 1,
          "availableSizes.size": 1,
          "availableSizes.potsList.priceWithPot": 1,
          "availableSizes.potsList.offerPrice": 1,
          "availableSizes.potsList.availableColors": 1,
          "potDetails._id": 1,
          "potDetails.name": 1,
          "potDetails.images": 1,
        },
      },
    ];

    const results = await plantModel.aggregate(pipeline);
    const total = results.length;

    if (!total) {
      throw new NotFoundError("No plants found matching your filters.")
    }

    res.status(200).json({
      success: true,
      total,
      page,
      limit,
      results,
    });
  } catch (error) {
    next(error)
  }
};
