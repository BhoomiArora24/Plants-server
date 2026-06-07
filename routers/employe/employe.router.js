import express from "express";
import authAdmin from "../../middleware/authAdmin.js";
import { getEmployeProfile, updateProfile } from "../../controllers/employe/employe.controller.js";
import upload from "../../middleware/multer.js";

const employeDataRouter = express.Router();

employeDataRouter.get('/profile',authAdmin,getEmployeProfile);
employeDataRouter.post('/update',upload.single('image'),authAdmin,updateProfile);
export default employeDataRouter;