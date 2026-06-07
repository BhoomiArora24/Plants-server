import express from "express";
import { uploadPlantImages } from "../../middleware/multer.js";
import {
  addPlant,
  getPlantById,
  deletePlant,
  getAllPlants,
  filterPlantWithPot,
  editPlant,
} from "../../controllers/product/plant.controller.js";
import authAdmin from "../../middleware/authAdmin.js";
import { validateAddPlant, validateEditPlant } from "../../middleware/validators/plantValidator.js";
import { parseAddPlantBody } from "../../middleware/parseData.middleware.js";

const plantRouter = express.Router();

plantRouter.post("/add", authAdmin,uploadPlantImages, parseAddPlantBody ,validateAddPlant, addPlant);

plantRouter.get("/get/:id", getPlantById);

plantRouter.get("/get-all", getAllPlants);

// /api/plants/filter?subCategory=Indoor&minPrice=200&maxPrice=800&page=2&limit=10
plantRouter.get("/filter", filterPlantWithPot);

plantRouter.put("/edit/:id", authAdmin,uploadPlantImages, parseAddPlantBody ,validateEditPlant, editPlant);

plantRouter.delete("/delete/:plantId", authAdmin, deletePlant);

export default plantRouter;
