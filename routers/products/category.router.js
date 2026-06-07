import express from "express";
import { addCategory, deleteCategory,editCategory,getAllCategories,getCategoryById} from "../../controllers/product/category.controller.js";
import authUser from "../../middleware/auth.js";
import authAdmin from "../../middleware/authAdmin.js";
import { validateCategory } from "../../middleware/validators/categoryValidator.js";


const categoryRouter = express.Router();

categoryRouter.post("/add-category",authAdmin,validateCategory, addCategory); // add category
categoryRouter.post("/edit-category/:categoryId",authAdmin,validateCategory,editCategory)
categoryRouter.delete("/category/:categoryId",authAdmin, deleteCategory); // delete category
categoryRouter.get("/category-all", getAllCategories);          // Get all categories
categoryRouter.get("/category/:categoryId", getCategoryById); // Get category by ID
export default categoryRouter;
