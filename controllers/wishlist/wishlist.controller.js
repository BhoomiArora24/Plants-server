import WishlistModel from "../../models/wishlist/wishlist.model.js";
import plantWithPotModel from "../../models/product/plant.product.js";
import itemModel from "../../models/product/item.product.js";
import { ConflictError, NotFoundError, UnauthorizedError, ValidationError } from "../../utils/customError.js";

export const addToWishlist = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    const { productId } = req.body;

    if (!userId || !productId) {
      throw new ValidationError("Missing userId or productId" )
    }

    // Detect product type
    let productType = null;
    const plantExists = await plantWithPotModel.exists({ _id: productId });
    if (plantExists) productType = "plantWithPot";
    else {
      const itemExists = await itemModel.exists({ _id: productId });
      if (itemExists) productType = "item";
    }

    if (!productType) {
      throw new NotFoundError("Product not found in database")
    }

    const alreadyExists = await WishlistModel.findOne({
      userId,
      "items.productId": productId,
    });

    if (alreadyExists) {
      throw new ConflictError("Already in wishlist")
    }

    const wishlist = new WishlistModel({
      userId,
      items: {
        productId,
        productType,
      },
    });

    await wishlist.save();

    return res.status(200).json({
      success: true,
      message: "Added to wishlist successfully",
      wishlist,
    });
  } catch (error) {
   next(error)
  }
};


export const getWishlist = async (req, res, next) => {
  try {
    const userId = req.user?.id||req?.user?._id;
    if(!userId)throw new UnauthorizedError("Unauthorized")

    const wishlist = await WishlistModel.find({ userId }).lean();

    const populatedItems = await Promise.all(
      wishlist.map(async (item) => {
        const { productId, productType } = item?.items || {};
        if (!productId) return null;

        let product;

        if (productType === "item") {
          product = await itemModel.findById(productId).lean();
        } else if (productType === "plantWithPot") {
          product = await plantWithPotModel
            .findById(productId)
            .populate({
              path: "availableSizes.potsList.potId",
              model: "item",
            })
            .lean();
        }

        return product ? { ...item, product } : null;
      })
    );

    const validProducts = populatedItems.filter(Boolean);

    return res.status(200).json({
      success: true,
      total: validProducts.length,
      wishlist: validProducts,
    });
  } catch (error) {
    next(error)
  }
};

export const deleteFromWishlist = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if(!userId)throw new UnauthorizedError("Unathorized")
    const { wishlistId } = req.params;

    if (!userId || !wishlistId) {
      throw new ValidationError("User ID and product ID are required.")
    }

    const deleted = await WishlistModel.findByIdAndDelete(wishlistId)

    if (!deleted) {
      throw new NotFoundError("Item not found in wishlist.")
    }

    return res.status(200).json({
      success: true,
      message: "Item removed from wishlist successfully.",
    });
  } catch (error) {
    next(error)
  }
};
