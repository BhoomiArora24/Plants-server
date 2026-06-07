import express from "express";
import {
  addVendor,
  deleteVendor,
  editVendor,
  getVendor,
  getVendorById,
} from "../../controllers/admin/vandor.controller.js";
import { validateVendor } from "../../middleware/validators/vendorValidator.js";
import authAdmin from "../../middleware/authAdmin.js";
const vendorRouter = express.Router();

//vendor router
vendorRouter.post("/add-vendor",validateVendor, addVendor);
vendorRouter.post("/edit-vendor/:vendorId",validateVendor, editVendor);
vendorRouter.get("/all-vendor",getVendor);
vendorRouter.get("/get-vender/:vendorId", getVendorById);
vendorRouter.post("/delete/:id",authAdmin,deleteVendor);

export default vendorRouter;
