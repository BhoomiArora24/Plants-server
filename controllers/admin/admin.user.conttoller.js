import userModel from "../../models/auth/auth.model.js";
import CartModel from "../../models/order/cart.model.js";
import { UnauthorizedError } from "../../utils/customError.js";

export const getAllUser = async (req, res, next) => {
  try {
    const userId = req?.user?.id || req?.user?._id;
    if (!userId) throw new UnauthorizedError("Unauthorized");

    // Pagination params
    const page = parseInt(req?.query?.page) || 1;
    const limit = parseInt(req?.query?.limit) || 10;
    const skip = (page - 1) * limit;

    // Query
    const [users, totalUsers] = await Promise.all([
      userModel.find({})
        .skip(skip)
        .limit(limit)
        .select("-password")
        .sort({ createdAt: -1 }),
      userModel.countDocuments(),
    ]);

    const totalPages = Math.ceil(totalUsers / limit);

    res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      pagination: {
        totalUsers,
        totalPages,
        currentPage: page,
        limit,
      },
      data: users,
    });
  } catch (error) {
    next(error);
  }
};


export const getUserByCart = async (req, res, next) => {
  try {
    const cartsByUser = await CartModel.aggregate([
      {
        $group: {
          _id: "$userId",
          carts: { $push: "$$ROOT" },
          totalCarts: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: "users", // collection name
          localField: "_id",
          foreignField: "_id",
          as: "user"
        }
      },
      { $unwind: "$user" },
      {
        $project: {
          user: 1,
          carts: 1,
          totalCarts: 1
        }
      }
    ]);

    res.status(200).json({
      success: true,
      message: "Carts grouped by user",
      data: cartsByUser
    });
  } catch (error) {
    next(error);
  }
};

export const getUserByCartByDate = async (req, res, next) => {
  try {
    const { startDate, endDate, page = 1, limit = 10 } = req.query;

    const filter = {};

    // Date filter
    if (startDate || endDate) {
      filter.createdAt = {};

      if (startDate) {
        filter.createdAt.$gte = new Date(startDate);
      }

      if (endDate) {
        filter.createdAt.$lte = new Date(endDate);
      }
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [cart, total] = await Promise.all([
      CartModel.find(filter)
        .populate("userId")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),

      CartModel.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      message: "Filtered cart data fetched successfully",
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / limit),
      },
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};
