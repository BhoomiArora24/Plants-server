import express from 'express';
import authAdmin from '../../middleware/authAdmin.js';
import { getProfile } from '../../controllers/user/user.controller.js';
import { blockEmployee, blockUser, getAdminDashboardData, getLowStockItems, userOrderData } from '../../controllers/admin/admin.controller.js';

const adminRouter = express.Router();

adminRouter.get('/get/:id',authAdmin,getProfile);
adminRouter.get('/get-data', getAdminDashboardData);
adminRouter.get('/user-order/:id',authAdmin,userOrderData);
adminRouter.post('/user-block/:id',authAdmin,blockUser)
adminRouter.post('/employe/:id',authAdmin,blockEmployee);
adminRouter.get('/low-stock',authAdmin,getLowStockItems);

export default adminRouter;