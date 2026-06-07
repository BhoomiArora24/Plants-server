import { NotFoundError } from "openai";
import userModel from "../../models/auth/auth.model.js";
import orderModel from "../../models/order/order.model.js";
import itemModel from "../../models/product/item.product.js";
import plantModel from "../../models/product/plant.product.js";
import { BadRequestError, ForbiddenError, UnauthorizedError } from "../../utils/customError.js";
import blockUserModel from "../../models/block/blockedUser.model.js";
import employeModel from "../../models/employe/employe.model.js";

export const getAdminDashboardData = async (req, res) => {
  try {
    const totalOrders = await orderModel.countDocuments();
    const totalUser = await userModel.countDocuments();
    const totalItems = await itemModel.countDocuments();
    const totalPlantWithPot = await plantModel.countDocuments();
    const totalProduct = totalItems + totalPlantWithPot;
    const lastMonthDate = new Date();
    lastMonthDate.setMonth(lastMonthDate.getMonth() - 1);

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const startOfNextMonth = new Date(startOfMonth);
    startOfNextMonth.setMonth(startOfNextMonth.getMonth() + 1);

    const thisMonthOrders = await orderModel.countDocuments({
      createdAt: {
        $gte: startOfMonth,
        $lt: startOfNextMonth,
      },
    });
    const startOfLastMonth = new Date();
    startOfLastMonth.setMonth(startOfLastMonth.getMonth() - 1);
    startOfLastMonth.setDate(1);
    startOfLastMonth.setHours(0, 0, 0, 0);

    const startOfThisMonth = new Date();
    startOfThisMonth.setDate(1);
    startOfThisMonth.setHours(0, 0, 0, 0);

    const totalOrdersLastMonth = await orderModel.countDocuments({
      createdAt: {
        $gte: startOfLastMonth,
        $lt: startOfThisMonth,
      },
    });

    const data = {
      totalOrders,
      totalUser,
      totalProduct,
      totalOrdersLastMonth,
      thisMonthOrders,
    };

    res.status(200).json({ success: true, data, message: "Dashboard data" });
  } catch (error) {
    next(error);
  }
};

export const userOrderData = async (req, res) => {
  try {
    const userId = req?.params?.id;
    if (!userId) {
      throw new BadRequestError("userId not found");
    }
    const user = await userModel.findById(userId);
    if (!user) {
      throw new NotFoundError("User with this id is not avilable");
    }
    const totalOrders = await orderModel
      .find({ user: userId })
      .countDocuments();
    const cancelOrder = await orderModel
      .find({ user: userId, shipmentStatus: "cancelled" })
      .countDocuments();
    const data = {
      totalOrders,
      cancelOrder,
    };
    res.status(200).json({ success: true, message: "User order data", data });
  } catch (error) {
    next(error);
  }
};

export const blockUser = async (req, res) => {
  try {
    const id = req?.user?.id || req?.user?._id;
    const userId = req?.params?.id;
    if (!userId) {
      throw new BadRequestError("user id is required");
    }
    const user = await userModel.findById(userId);
    if (!user) {
      throw new NotFoundError("user with this id not found");
    }
    const blockUser = await blockUserModel.create({
      email: user?.email,
      createdBy: id,
    });

    await userModel.findByIdAndDelete(userId);

    res.status(200).json({ success: true, message: "user has been blocked" });
  } catch (error) {
    next(error);
  }
};


export const blockEmployee = async(req,res,next)=>{
    try {
      const userId = req?.user.id || req?.user?._id;
      const {id} = req?.params ||{}
      if(userId){
        throw new UnauthorizedError()
      }
      await employeModel.findByIdAndUpdate(id,{isBlocked:true,updatedBy:userId},{new:true})
      res.status(200).json({success:true,message:"User blocked"})
    } catch (error) {
     next(error) 
    }
}


export const getLowStockItems = async (req, res, next) => {
  try {
    // optional query param: ?limit=20
    const limit = parseInt(req.query.limit, 10) || 50;

    const lowStockItems = await itemModel
      .find({
        $or: [

          { stock: { $lt: 20 } },
          { "variants.availableColors.stock": { $lt: 20 } },
        ],
      })
      .limit(limit)
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      count: lowStockItems.length,
      data: lowStockItems,
    });
  } catch (error) {
    next(error);
  }
};
