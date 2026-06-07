import CartModel from "../../models/order/cart.model.js";
import PlantModel from "../../models/product/plant.product.js";
import ItemModel from "../../models/product/item.product.js";
import {
  BadRequestError,
  NotFoundError,
  ValidationError,
} from "../../utils/customError.js";

export const addToCart = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    console.log(userId)
    let {
      plantId,
      itemId,
      potId,
      size,
      color,
      quantity = 1,
      productType,
    } = req?.body ?? {};
    console.log(productType)

    // Auto-trim string fields
    size = size?.trim();
    color = color?.trim();
    productType = productType?.trim();

    if (!userId || !productType) {
      throw new ValidationError("Missing required fields");
    }

    let sellingPrice = 0;
    let availableStock = 0;

    //  PLANT WITH POT
    if (productType === "plantWithPot") {
      const plant = await PlantModel.findById(plantId);
      if (!plant) throw new NotFoundError("Plant not found");

      const pot = await ItemModel.findById(potId);
      if (!pot) throw new NotFoundError("Pot not found");

      // 1️ Match size
      const selectedSize = plant.availableSizes.find(
        (s) => s.size.trim().toLowerCase() === size.toLowerCase()
      );
      if (!selectedSize)
        throw new NotFoundError(`Size '${size}' not found for this plant.`);

      // Match pot within that size
      const selectedPot = selectedSize.potsList.find(
        (p) => p.potId.toString() === potId.toString()
      );
      if (!selectedPot)
        throw new NotFoundError(
          "selected pot not available for this plant size."
        );

      // Match color
      const selectedColor = selectedPot.availableColors.find(
        (c) => c.color.trim().toLowerCase() === color.toLowerCase()
      );
      if (!selectedColor)
        throw new NotFoundError(`Color '${color}' not found for this pot.`);

      //  Get color stock from pot variant
      const variantMatch = pot.variants.find(
        (v) => v.label.trim().toLowerCase() === size.toLowerCase()
      );
      if (!variantMatch)
        throw new NotFoundError(`Pot variant '${size}' not found.`);

      const colorStockObj = variantMatch.availableColors.find(
        (clr) => clr.color.trim().toLowerCase() === color.toLowerCase()
      );
      if (!colorStockObj)
        throw new NotFoundError(
          `Color '${color}' not found for pot '${pot.name}'.`
        );

      availableStock = colorStockObj.stock ?? 0;
      sellingPrice =
        (selectedPot.offerPrice ?? selectedPot.priceWithPot ?? 0) +
        (pot.offerPrice ?? pot.sellingPrice ?? 0);

      if (availableStock <= 0) throw new BadRequestError("Out of stock.");

      if (quantity > availableStock)
        throw new BadRequestError(`Only ${availableStock} left in stock.`);
    }

    // STANDALONE ITEM
    if (productType === "item") {
      const item = await ItemModel.findById(itemId);
      if (!item) throw new NotFoundError("item not found");

      let colorStockObj;

      if (size && color) {
        const variant = item.variants.find(
          (v) => v.label.trim().toLowerCase() === size.toLowerCase()
        );
        colorStockObj = variant?.availableColors?.find(
          (clr) => clr.color.trim().toLowerCase() === color.toLowerCase()
        );

        availableStock = colorStockObj?.stock ?? 0;
        sellingPrice = variant?.offerPrice ?? variant?.sellingPrice ?? 0;
      } else {
        availableStock = item?.stock ?? 0;
        sellingPrice = item?.offerPrice ?? item?.sellingPrice ?? 0;
      }

      if (availableStock <= 0) throw new BadRequestError("Out of stock.");

      if (quantity > availableStock)
        throw new BadRequestError(`Only ${availableStock} left in stock.`);
    }

    //  Check existing cart item
    const existingCartItem = await CartModel.findOne({
      userId,
      plantId: plantId || null,
      itemId: itemId || null,
      potId: potId || null,
      size,
      color,
    });

    if (existingCartItem) {
      const newQuantity = existingCartItem.quantity + quantity;

      //  Fix: allow equal stock (<=)
      if (newQuantity > availableStock) {
        throw new BadRequestError(
          availableStock === 0
            ? "Out of stock."
            : `Only ${availableStock} left in stock.`
        );
      }

      existingCartItem.quantity = newQuantity;
      existingCartItem.totalPrice =
        existingCartItem.quantity * existingCartItem.sellingPrice;
      await existingCartItem.save();

      return res.status(200).json({
        success: true,
        message: "Cart updated successfully.",
        cart: existingCartItem,
      });
    }

    //  Add new cart item
    if (quantity > availableStock) {
      throw new BadRequestError(
        availableStock === 0
          ? "Out of stock."
          : `Only ${availableStock} left in stock.`
      );
    }

    const newCartItem = new CartModel({
      userId,
      plantId,
      itemId,
      potId,
      size,
      color,
      quantity,
      sellingPrice,
      totalPrice: sellingPrice * quantity,
      productType,
    });

    await newCartItem.save();

    return res.status(201).json({
      success: true,
      message: "Item added to cart successfully.",
      cart: newCartItem,
    });
  } catch (error) {
    next(error)
  }
};

// UPDATE CART ITEM CONTROLLER
export const updateCartItem = async (req, res, next) => {
  try {
    const { cartId } = req?.params ?? {};
    const { size, color, quantity } = req?.body ?? {};
    const userId = req?.user?.id;

    if (!cartId || !userId) {
    throw new ValidationError("Missing cart ID or user information.")
    }

    const cartItem = await CartModel.findOne({ _id: cartId, userId });
    if (!cartItem)throw new NotFoundError("Cart item not found.")

    const {
      plantId,
      potId,
      itemId,
      productType,
      sellingPrice: oldSellingPrice,
    } = cartItem;

    let sellingPrice = oldSellingPrice;
    let availableStock = 0;

    // ------------------------------
    //  CASE 1: Plant + Pot combo
    // ------------------------------
    if (productType === "plantWithPot") {
      const plant = await PlantModel.findById(plantId);
      const pot = await ItemModel.findById(potId);

      if (!plant || !pot) {
        throw new NotFoundError("Plant or pot not found.")
      }

      const selectedSize = size ?? cartItem.size;
      const selectedColor = color ?? cartItem.color;

      // Find size object
      const sizeObj = plant.availableSizes?.find(
        (s) => s.size?.toLowerCase() === selectedSize?.toLowerCase()
      );
      if (!sizeObj) throw new BadRequestError(`Size '${selectedSize}' not available for this plant.`)

      // Find color inside potsList → availableColors
      let colorObj = null;
      for (const potEntry of sizeObj.potsList ?? []) {
        for (const colorEntry of potEntry.availableColors ?? []) {
          if (
            colorEntry.color?.toLowerCase() === selectedColor?.toLowerCase()
          ) {
            colorObj = colorEntry;
            break;
          }
        }
        if (colorObj) break;
      }

      if (!colorObj) throw new BadRequestError(`Color '${selectedColor}' not found for selected size.`)
      // Calculate available stock — based on both color and pot
      availableStock = Math.min(colorObj?.stock ?? 0, pot?.stock ?? 0);

      if (availableStock <= 0) throw new BadRequestError( "Selected variant is out of stock.")

      const newQty = quantity ?? cartItem.quantity;
      if (newQty > availableStock) {
        throw new BadRequestError(`Only ${availableStock} available for this selection.`)
      }

      // Calculate price (plant + pot)
      const plantPrice = sizeObj?.price ?? 0;
      const potPrice = pot?.sellingPrice ?? 0;
      sellingPrice = plantPrice + potPrice;

      //  Update cart item fields
      cartItem.size = selectedSize;
      cartItem.color = selectedColor;
      cartItem.quantity = newQty;
      cartItem.sellingPrice = sellingPrice;
      cartItem.totalPrice = newQty * sellingPrice;
    }

    //  CASE 2: Standalone Item
    else if (productType === "item") {
      const item = await ItemModel.findById(itemId);
      if (!item)throw new NotFoundError("Item not found.")

      availableStock = item?.stock ?? 0;
      if (availableStock <= 0)throw new BadRequestError("Item is currently out of stock.")

      const newQty = quantity ?? cartItem.quantity;
      if (newQty > availableStock) {
        throw new BadRequestError(`Only ${availableStock} available in stock.`)
      }

      sellingPrice = item?.sellingPrice ?? oldSellingPrice;

      //  Update fields
      cartItem.quantity = newQty;
      cartItem.sellingPrice = sellingPrice;
      cartItem.totalPrice = newQty * sellingPrice;
    }

    //  Save and return
    await cartItem.save();

    return res.status(200).json({
      success: true,
      message: "Cart item updated successfully.",
      cart: cartItem,
    });
  } catch (error) {
      next(error)
  }
};

export const getAllCartItems = async (req, res, next) => {
  try {
    const userId = req?.user?.id;
    const page = parseInt(req?.query?.page ?? 1);
    const limit = parseInt(req?.query?.limit ?? 10);
    const skip = (page - 1) * limit;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required.",
      });
    }

    const [items, total] = await Promise.all([
      CartModel.find({ userId })
        .populate({
          path: "plantId",
          populate: {
            path: "availableSizes.potsList.potId",
            model: "item",
          },
        })
        .populate("itemId")
        .populate("potId")
        .skip(skip)
        .limit(limit)
        .lean(),
      CartModel.countDocuments({ userId }),
    ]);

    const enrichedItems = items?.map((cartItem) => {
      let displayImage = "";
      const selectedColor = cartItem?.color?.toLowerCase()?.trim();

      if (cartItem?.productType === "plantWithPot" && cartItem?.plantId) {
        // Find color image for the selected color from plant’s nested structure
        const colorInfo = cartItem?.plantId?.availableSizes
          ?.flatMap((size) => size?.potsList ?? [])
          ?.flatMap((pot) => pot?.availableColors ?? [])
          ?.find((c) => c?.color?.toLowerCase()?.trim() === selectedColor);

        displayImage =
          colorInfo?.imageWithPlant ?? cartItem?.plantId?.bannerImg?.[0] ?? "";
      } else if (cartItem?.productType === "item" && cartItem?.itemId) {
        // Get correct color image for direct item
        const colorVariant = cartItem?.itemId?.colorCategory?.find(
          (c) => c?.color?.toLowerCase()?.trim() === selectedColor
        );

        displayImage =
          colorVariant?.image ?? cartItem?.itemId?.bannerImg?.[0] ?? "";
      }

      return {
        ...cartItem,
        displayImage,
      };
    });

    return res.status(200).json({
      success: true,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalItems: total,
      cartItems: enrichedItems ?? [],
    });
  } catch (error) {
    console.error("Get Cart Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching cart items.",
      error: error?.message ?? "Unexpected error",
    });
  }
};

export const getCartItemById = async (req, res, next) => {
  try {
    const { cartId } = req?.params ?? {};
    const userId = req?.user?.id;

    if (!cartId || !userId) {
      throw new ValidationError("Missing cartId or user information.")
    }

    const cartItem = await CartModel.findOne({ _id: cartId, userId })
      .populate("itemId")
      .populate("plantId")
      .populate("potId")
      .lean();

    if (!cartItem) {
      throw new NotFoundError("Cart item not found.")
    }

    const selectedColor = cartItem?.color?.toLowerCase()?.trim();
    let displayImage = "";
    let productDetails = {};

    if (cartItem?.productType === "plantWithPot" && cartItem?.plantId) {
      const colorInfo = cartItem?.plantId?.availableSizes
        ?.flatMap((size) => size?.potsList ?? [])
        ?.flatMap((pot) => pot?.availableColors ?? [])
        ?.find((c) => c?.color?.toLowerCase()?.trim() === selectedColor);

      displayImage =
        colorInfo?.imageWithPlant ?? cartItem?.plantId?.bannerImg?.[0] ?? "";

      productDetails = {
        name: cartItem?.plantId?.name ?? "Unknown Plant",
        size: cartItem?.size ?? "",
        color: cartItem?.color ?? "",
        pot: cartItem?.potId?.name ?? "",
      };
    } else if (cartItem?.productType === "item" && cartItem?.itemId) {
      const colorVariant = cartItem?.itemId?.colorCategory?.find(
        (c) => c?.color?.toLowerCase()?.trim() === selectedColor
      );

      displayImage =
        colorVariant?.image ?? cartItem?.itemId?.bannerImg?.[0] ?? "";

      productDetails = {
        name: cartItem?.itemId?.name ?? "Unknown Item",
        size: cartItem?.size ?? "",
        color: cartItem?.color ?? "",
      };
    }

    return res.status(200).json({
      success: true,
      message: "Cart item fetched successfully.",
      cartItem: {
        ...cartItem,
        displayImage,
        productDetails,
      },
    });
  } catch (error) {
    next(error)
  }
};

export const getCartItemsByUserId = async (req, res, next) => {
  try {
    const userId = req?.user?.id;

    if (!userId) {
      throw new BadRequestError("User ID is required to fetch cart items.")
    }

    // Fetch cart items with population
    const cartItems = await CartModel.find({ userId })
      .populate({
        path: "plantId",
        populate: {
          path: "availableSizes.potsList.potId",
          model: "item",
        },
      })
      .populate("itemId")
      .populate("potId")
      .lean();

    if (!cartItems?.length) {
      return res.status(200).json({
        success: true,
        message: "No items in cart for this user.",
        cartItems: [],
        totalAmount: 0,
      });
    }

    // Process each item
    const enrichedCart = cartItems.map((cartItem) => {
      let displayImage = "";
      const selectedColor = cartItem?.color?.toLowerCase()?.trim();

      if (cartItem?.productType === "plantWithPot" && cartItem?.plantId) {
        const colorInfo = cartItem?.plantId?.availableSizes
          ?.flatMap((size) => size?.potsList ?? [])
          ?.flatMap((pot) => pot?.availableColors ?? [])
          ?.find((c) => c?.color?.toLowerCase()?.trim() === selectedColor);

        displayImage =
          colorInfo?.imageWithPlant ?? cartItem?.plantId?.bannerImg?.[0] ?? "";
      } else if (cartItem?.productType === "item" && cartItem?.itemId) {
        const colorVariant = cartItem?.itemId?.colorCategory?.find(
          (c) => c?.color?.toLowerCase()?.trim() === selectedColor
        );

        displayImage =
          colorVariant?.image ?? cartItem?.itemId?.bannerImg?.[0] ?? "";
      }

      return {
        ...cartItem,
        displayImage,
      };
    });

    // Calculate total cart value
    const totalAmount = enrichedCart.reduce(
      (sum, item) => sum + (item?.totalPrice ?? 0),
      0
    );

    return res.status(200).json({
      success: true,
      message: "User cart items fetched successfully.",
      totalItems: enrichedCart.length,
      totalAmount,
      cartItems: enrichedCart,
    });
  } catch (error) {
    next(error)
  }
};
export const deleteCartItem = async (req, res, next) => {
  try {
    const userId = req?.user?.id;
    const { cartId } = req?.params ?? {};

    if (!userId || !cartId) {
      throw new BadRequestError("Missing userId or cartId.")
    }

    // Find the item first
    const existingItem = await CartModel.findOne({ _id: cartId, userId });

    if (!existingItem) {
      throw new NotFoundError("Cart item not found or does not belong to the user.")
    }

    // Delete item
    await CartModel.deleteOne({ _id: cartId, userId });

    //  Get updated cart to return
    const remainingItems = await CartModel.find({ userId }).lean();
    const totalAmount = remainingItems.reduce(
      (sum, item) => sum + (item?.totalPrice ?? 0),
      0
    );

    return res.status(200).json({
      success: true,
      message: "Item removed from cart successfully.",
      totalItems: remainingItems.length,
      totalAmount,
      cartItems: remainingItems,
    });
  } catch (error) {
    next(error)
  }
};
