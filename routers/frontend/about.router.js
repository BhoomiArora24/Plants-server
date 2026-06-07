import express from "express";
import {
  addAbout,
  editAbout,
  getAllAbout,
  deleteAbout,
} from "../../controllers/frontend/about.controller.js";
import authAdmin from "../../middleware/authAdmin.js";
import { uploadAboutImages } from "../../middleware/multer.js";

const aboutRouter = express.Router();



aboutRouter.post(
  "/add",
  authAdmin,
  uploadAboutImages,
  addAbout
);

// Edit About Section
aboutRouter.put(
  "/edit/:id",
    authAdmin,
  uploadAboutImages,
  editAbout
);

// Get All About Sections
aboutRouter.get("/all", getAllAbout);

//  Delete About Section
aboutRouter.delete(
  "/delete/:id",authAdmin,
  deleteAbout
);

export default aboutRouter;
