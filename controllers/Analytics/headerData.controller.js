import Order from "../../models/order/order.model.js";
import User from "../../models/auth/auth.model.js";

export const getHeaderData = async (req, res, next) => {
  try {
    const month = req.query.month ? Number(req.query.month) : null;

    let dateFilter = {};
    if (month) {
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - month);
      dateFilter.createdAt = { $gte: startDate };
    }
    const orderStats = await Order.aggregate([
      {
        $match: {
          shipmentStatus: "Delivered",
          ...dateFilter
        }
      },
      {
        $group: {
          _id: null,
          totalSales: { $sum: "$totalPrice" },
          totalOrders: { $sum: 1 }
        }
      }
    ]);

    const totalSales = orderStats[0]?.totalSales || 0;
    const totalOrders = orderStats[0]?.totalOrders || 0;

    const avgOrderValue =
      totalOrders > 0 ? totalSales / totalOrders : 0;

    const totalUsers = await User.countDocuments(dateFilter);

    const orderingUsers = await Order.distinct("user", {
      shipmentStatus: "Delivered",
      ...dateFilter
    });

    const conversionRate =
      totalUsers > 0
        ? ((orderingUsers.length / totalUsers) * 100).toFixed(2)
        : 0;

    res.status(200).json({
      success: true,
      data: {
        totalSales,
        totalOrders,
        avgOrderValue: Number(avgOrderValue.toFixed(2)),
        conversionRate: Number(conversionRate),
        period: month ? `Last ${month} month(s)` : "All Time"
      }
    });
  } catch (error) {
    next(error);
  }
};


export const getOrdersByCategory = async (req, res, next) => {
  try {
    const { category } = req.query;

    const baseMatch = {
      shipmentStatus: "Delivered"
    };

    const pipeline = [
      { $match: baseMatch },

      { $unwind: "$orderItems" },

      {
        $lookup: {
          from: "items",
          localField: "orderItems.itemDetails.item",
          foreignField: "_id",
          as: "itemData"
        }
      },

      // Plant lookups
      {
        $lookup: {
          from: "plants",
          localField: "orderItems.comboDetails.plant",
          foreignField: "_id",
          as: "plantData"
        }
      },
      {
        $lookup: {
          from: "items",
          localField: "plantData.plantId",
          foreignField: "_id",
          as: "plantItemData"
        }
      },

      // Normalize item
      {
        $addFields: {
          finalItem: {
            $cond: [
              { $eq: ["$orderItems.type", "plant"] },
              { $arrayElemAt: ["$plantItemData", 0] },
              { $arrayElemAt: ["$itemData", 0] }
            ]
          }
        }
      }
    ];

    if (category) {
      pipeline.push({
        $match: {
          "finalItem.category": category
        }
      });
    }

    const totalPipeline = [
      ...pipeline,
      {
        $group: {
          _id: "$_id"
        }
      },
      {
        $count: "totalOrders"
      }
    ];

    const totalResult = await Order.aggregate(totalPipeline);
    const totalOrders = totalResult[0]?.totalOrders || 0;

   
    if (category) {
      
      pipeline.push(
        { $unwind: "$finalItem.subCategory" },
        {
          $group: {
            _id: "$finalItem.subCategory",
            orderCount: { $sum: 1 }
          }
        },
        {
          $project: {
            _id: 0,
            subCategory: "$_id",
            orderCount: 1
          }
        }
      );
    } else {
      pipeline.push(
        {
          $group: {
            _id: "$finalItem.category",
            orderCount: { $sum: 1 }
          }
        },
        {
          $project: {
            _id: 0,
            category: "$_id",
            orderCount: 1
          }
        }
      );
    }

    const data = await Order.aggregate(pipeline);

    res.status(200).json({
      success: true,
      totalOrders,
      data
    });
  } catch (error) {
    next(error);
  }
};


export const getOrdersByMonth = async (req, res, next) => {
  try {
    const year = Number(req.query.year);
    const months = req.query.months ? Number(req.query.months) : null;

    if (!year) {
      return res.status(400).json({
        success: false,
        message: "Year is required"
      });
    }

    let startDate;
    let endDate = new Date(year + 1, 0, 1); // Jan 1 of next year

    if (months) {
      // last N months
      startDate = new Date();
      startDate.setMonth(startDate.getMonth() - months);
    } else {
      // full year
      startDate = new Date(year, 0, 1); // Jan 1
    }

    const orders = await Order.aggregate([
      {
        $match: {
          createdAt: {
            $gte: startDate,
            $lt: endDate
          },
          shipmentStatus: "Delivered"
        }
      },
      {
        $group: {
          _id: { month: { $month: "$createdAt" } },
          orderCount: { $sum: 1 }
        }
      },
      {
        $sort: { "_id.month": 1 }
      }
    ]);

    // Month name mapping
    const monthMap = {
      1: "Jan",
      2: "Feb",
      3: "Mar",
      4: "Apr",
      5: "May",
      6: "Jun",
      7: "Jul",
      8: "Aug",
      9: "Sep",
      10: "Oct",
      11: "Nov",
      12: "Dec"
    };

    // Initialize response with 0
    const result = {};
    Object.values(monthMap).forEach(m => (result[m] = 0));

    orders.forEach(o => {
      result[monthMap[o._id.month]] = o.orderCount;
    });

    res.status(200).json({
      success: true,
      year,
      period: months ? `Last ${months} months` : "Full Year",
      data: result
    });
  } catch (error) {
    next(error);
  }
};