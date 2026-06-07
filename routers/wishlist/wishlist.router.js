import express from "express";
import {
  addToWishlist,
  getWishlist,
  deleteFromWishlist
} from "../../controllers/wishlist/wishlist.controller.js";

import authUser from "../../middleware/auth.js";

const wishlistRouter = express.Router();

wishlistRouter.post(
  "/add",
  authUser,
  addToWishlist
);

wishlistRouter.get("/user", authUser, getWishlist);

wishlistRouter.delete(
  "/delete/:wishlistId",
  authUser,
  deleteFromWishlist
);

export default wishlistRouter;