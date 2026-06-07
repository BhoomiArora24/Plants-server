import express from "express";
import { getAllUser, getUserByCart, getUserByCartByDate } from "../../controllers/admin/admin.user.conttoller.js";
import authAdmin from "../../middleware/authAdmin.js";

const userDataRouter = express.Router();

userDataRouter.get('/get',authAdmin,getAllUser);
userDataRouter.get('/cart',getUserByCart);
userDataRouter.get('/filter-by-date',authAdmin,getUserByCartByDate)

export default userDataRouter;