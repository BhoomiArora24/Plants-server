import express from "express";
import {
  addToCart,
  updateCartItem,
  getAllCartItems,
  getCartItemById,
  getCartItemsByUserId,
  deleteCartItem,
} from "../../controllers/order/cart.controller.js";
import authUser from "../../middleware/auth.js";
import authAdmin from "../../middleware/authAdmin.js";

const cartRouter = express.Router();

//  Add item to cart
cartRouter.post("/add", authUser, addToCart);

// Update cart item (quantity, color, size, etc.)
cartRouter.put("/update/:cartId", authUser, updateCartItem);

// Get all cart items with pagination
cartRouter.get("/all", authAdmin, getAllCartItems);

// Get a specific cart item by its ID
cartRouter.get("/cart-id/:cartId",  getCartItemById);

//  Get all cart items for the logged-in user (with total)
cartRouter.get("/user", authUser, getCartItemsByUserId);

//  Delete a specific cart item
cartRouter.delete("/delete/:cartId", authUser, deleteCartItem);

export default cartRouter;
