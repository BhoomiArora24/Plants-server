import express from "express";
import {
  addAddress,
  deleteAddress,
  updateAddress,
  getMyAddresses,
  getAddressById,
  getCity,
  setDefaultAddress,
  reverseGeocode,
} from "../../controllers/address/address.controller.js";
import { validateAddress } from "../../middleware/validators/addressValidator.js";
import { checkServicablityInAddress } from "../../services/delhiveryOne.js";

const addressRouter = express.Router();

// Add new address
addressRouter.post("/add-address",validateAddress,  addAddress);

// Get all addresses of logged-in user
addressRouter.get("/getmy-address", getMyAddresses);

// Get single address by ID
addressRouter.get("/get-address/:id", getAddressById);

// Update address
addressRouter.put("/update-address/:id",validateAddress, updateAddress);

// Delete address
addressRouter.delete("/delete/:id", deleteAddress);

// Set default address
addressRouter.patch("/:id/default", setDefaultAddress);

// Get city by pincode (optional: public)
addressRouter.get("/pincode/:pin", getCity);

addressRouter.get("/reverse-geocode", reverseGeocode);

addressRouter.get("/order/:pincode",checkServicablityInAddress)

export default addressRouter;
