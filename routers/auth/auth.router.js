import express from "express";
import {
  addNewPassword,
  deleteMyAccount,
  forgotPassword,
  googleLogin,
  logoutUser,
  refreshAccessToken,
  userLogin,
  userRegister,
  verifyForgotOtp,
  verifyOtp,
} from "../../controllers/auth/auth.controller.js";
import { validateUser } from "../../middleware/validators/userValidator.js";
import { addPassword } from "../../controllers/auth/auth.controller.js";
import { authValidator } from "../../middleware/validators/authValidator.js";
import { oauth2client } from "../../config/OAuth/googleOauth.js";
import authUser from "../../middleware/auth.js";
import { validateForgotPass } from "../../middleware/validators/forgotpassValidator.js";

const authRouter = express.Router();

// User Registration
authRouter.post("/register", authValidator, userRegister);

// Otp verfication
authRouter.post("/verify-otp", verifyOtp);

//addPassword
authRouter.post("/add-pass", validateUser, addPassword);

// User Login
authRouter.post("/login", userLogin);

//User Logout
authRouter.post("/logout", logoutUser);

//Create access token
authRouter.post("/refresh", refreshAccessToken);

authRouter.post("/googleLogin", googleLogin);

authRouter.post("/delete", authUser, deleteMyAccount);

authRouter.post("/forgot", forgotPassword);

authRouter.post("/forgot/verify", verifyForgotOtp);

authRouter.post("/forgot/pass", validateForgotPass, addNewPassword);

export { authRouter };
