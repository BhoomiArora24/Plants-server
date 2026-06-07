import express from 'express'
import authUser from '../../middleware/auth.js';
import { cancelReviewOrder, createOrder, filterOrderByStatus, generateOrdersPdf, getAllOrders, getOrderById, getOrdersByUser, getPopularProducts } from '../../controllers/order/order.controller.js';
import authAdmin from '../../middleware/authAdmin.js';

const orderRouter = express.Router();

orderRouter.post('/add',authUser,createOrder);
orderRouter.post('/cancel/:orderId',authUser,cancelReviewOrder)
orderRouter.get("/user",authUser ,getOrdersByUser);

// Admin route
orderRouter.get("/get-all",authAdmin, getAllOrders);
orderRouter.get("/user/:id",authAdmin ,getOrdersByUser);
orderRouter.get("/get/:status",filterOrderByStatus);
orderRouter.get("/orders/report",authAdmin,generateOrdersPdf);
orderRouter.get("/popular-products",getPopularProducts);
orderRouter.get("/:orderId", getOrderById);
export default orderRouter;