import express from "express";
import {
  addItem,
  editItem,
  getAllItem,
  getItemById,
  deleteItem,
  filterItemsAndPlants,
  bulkUpdateItemsFromExcel,
} from "../../controllers/product/item.controller.js";

import {
  uploadItemImages,
} from "../../middleware/multer.js";

import authAdmin from "../../middleware/authAdmin.js";
import { validateAddItem,validatEditItem } from "../../middleware/validators/itemValidator.js";
import { parseAddItemBody, parseEditItemBody} from "../../middleware/parseData.middleware.js";

const itemRouter = express.Router();

// Add Item
itemRouter.post("/add", authAdmin, uploadItemImages,parseAddItemBody,validateAddItem, addItem);

// Edit Item
itemRouter.post("/edit/:itemId", authAdmin, uploadItemImages,parseEditItemBody,validatEditItem, editItem);

// Get All Items
itemRouter.get("/get", getAllItem);

// Get Item by ID
itemRouter.get("/get-id/:itemId", getItemById);

// Delete Item
itemRouter.delete("/delete/:itemId", authAdmin, deleteItem);

// Filter Items (by price, category, subCategory)
itemRouter.get("/filter", filterItemsAndPlants);

// update item using excel file
itemRouter.post("/bulk-update",authAdmin,bulkUpdateItemsFromExcel)

export default itemRouter;
