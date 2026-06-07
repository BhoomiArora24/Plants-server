// controllers/search.controller.js
import itemModel from "../../models/product/item.product.js";
import plantModel from "../../models/product/plant.product.js"

export const searchProducts = async (req, res, next) => {
  try {
    const { q = "" } = req.query;
    const keyword = q.trim();
    const regex = new RegExp(keyword, "i");

    // Pagination inputs
    let { page = 1, limit = 10 } = req.query;
    page = Number(page);
    limit = Number(limit);
    const skip = (page - 1) * limit;

    if (!keyword) {
      return res.json({
        success: true,
        count: 0,
        total: 0,
        page,
        limit,
        products: []
      });
    }

    //  SEARCH ITEMS
    const items = await itemModel.aggregate([
      {
        $match: {
          $or: [
            { name: { $regex: regex } },
            { category: { $regex: regex } },
            { subCategory: { $regex: regex } }
          ]
        }
      },
      {
        $project: {
          _id: 1,
          type: { $literal: "item" },
          name: 1,
          category: 1,
          subCategory: 1,
          bannerImg: 1,
          sellingPrice: 1,
          offerPrice: 1,
          variants: 1,
          stock: 1
        }
      }
    ]);

    //  SEARCH plantWithPot (plant combos)
    const plantCombos = await plantModel.aggregate([
      {
        $lookup: {
          from: "items",
          localField: "plantId",
          foreignField: "_id",
          as: "plantDetails"
        }
      },
      { $unwind: "$plantDetails" },

      {
        $match: {
          $or: [
            { "plantDetails.name": { $regex: regex } },
            { "plantDetails.category": { $regex: regex } },
            { availableSizes: { $elemMatch: { size: { $regex: regex } } } }
          ]
        }
      },

      {
        $project: {
          _id: 1,
          type: { $literal: "plantWithPot" },
          name: "$plantDetails.name",
          bannerImg: "$plantDetails.bannerImg",
          category: "$plantDetails.category",
          basePlantId: "$plantId",
          availableSizes: 1,
          isActive: 1
        }
      }
    ]);

    // MERGE
    const combined = [...items, ...plantCombos];

    // TOTAL before pagination
    const total = combined.length;
    page = combined.length/limit;

    // PAGINATION on merged results
    const paginatedResults = combined.slice(skip, skip + limit);

    return res.json({
      success: true,
      count: paginatedResults.length,
      total,
      page,
      limit,
      products: paginatedResults
    });

  } catch (error) {
    next(error);
  }
};
