import express from "express";
import {
  addPlantDetails,
  getAllPlantDetails,
  getPlantDetailsById,
  updatePlantDetailsById,
  deletePlantDetailsById,
} from "../../controllers/Qr/Qrdetails.js";
import { validatePlantDetails } from "../../middleware/validators/qrDetailValidator.js";
import authAdmin from "../../middleware/authAdmin.js";

const qrDetailsRouter = express.Router();

// {
//   "plant": "6728f27d9a3c1b4d55c21a92",
//   "scientificName": "Ficus lyrata",
//   "specialty": "Air Purifying and Aesthetic Foliage Plant",
//   "careInfo": {
//     "waterFrequency": "Twice a week",
//     "sunlight": "Bright, indirect sunlight",
//     "temperatureRange": "20°C - 30°C",
//     "humidityLevel": "65% - 75%",
//     "soilType": "Rich, well-draining soil mix",
//     "fertilizer": "Balanced liquid fertilizer every 2 weeks",
//     "repottingFrequency": "Once every year",
//     "pestControlTips": "Inspect leaves weekly and clean with neem oil spray",
//     "toxicity": true
//   },
//   "growthTips": "Rotate the plant every few days for even light exposure.",
//   "bloomSeason": "Summer and early autumn",
//   "origin": "West Africa",
//   "potRecommendation": "12-inch ceramic pot with good drainage"
// }

qrDetailsRouter.post(
  "/add",validatePlantDetails,
  addPlantDetails
);


qrDetailsRouter.get("/details/:id", getPlantDetailsById);

qrDetailsRouter.get("/details",authAdmin, getAllPlantDetails);

qrDetailsRouter.put(
  "/details/:id",authAdmin,
  validatePlantDetails,
  updatePlantDetailsById
);


qrDetailsRouter.delete(
  "/details/:id",authAdmin,
  deletePlantDetailsById
);

export default qrDetailsRouter;
