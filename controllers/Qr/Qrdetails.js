import PlantDetailsModel from "../../models/qrcode/Qrdetails.js";
import { ConflictError, NotFoundError, ValidationError } from "../../utils/customError.js";

export const addPlantDetails = async (req, res, next) => {
  try {
    const {
      plant,
      scientificName,
      specialty,
      careInfo,
      growthTips,
      bloomSeason,
      origin,
      potRecommendation,
    } = req?.body ?? {};

    const createdBy = req?.user?._id || req?.user?.id;

    // Check for existing details to prevent duplication
    if (plant) {
      const existingDetails = await PlantDetailsModel.findOne({ plant });
      if (existingDetails) {
        throw new ConflictError("Plant details already exist for this plant.")
      }
    }

    // Create new plant details
    const newPlantDetails = new PlantDetailsModel({
      plant,
      scientificName: scientificName?.trim(),
      specialty: specialty?.trim(),
      careInfo: {
        waterFrequency: careInfo?.waterFrequency ?? "Once a week",
        sunlight: careInfo?.sunlight ?? "Indirect sunlight",
        temperatureRange: careInfo?.temperatureRange ?? "18°C - 28°C",
        humidityLevel: careInfo?.humidityLevel ?? "60% - 70%",
        soilType: careInfo?.soilType ?? "Well-draining potting mix",
        fertilizer:
          careInfo?.fertilizer ?? "Organic fertilizer every 30 days",
        repottingFrequency:
          careInfo?.repottingFrequency ?? "Every 1-2 years",
        pestControlTips:
          careInfo?.pestControlTips ?? "Use neem oil spray weekly",
        toxicity:
          typeof careInfo?.toxicity === "boolean"
            ? careInfo.toxicity
            : false,
      },
      growthTips: growthTips?.trim() ?? "Rotate weekly for even growth. Avoid cold drafts.",
      bloomSeason: bloomSeason?.trim() ?? "Spring and summer",
      origin: origin?.trim() ?? "Unknown",
      potRecommendation: potRecommendation?.trim() ?? "12-inch terracotta or ceramic pot",
      createdBy,
    });

    await newPlantDetails.save();

    return res.status(201).json({
      success: true,
      message: "Plant details added successfully.",
      data: newPlantDetails,
    });
  } catch (error) {
   next(error)
  }
};
export const updatePlantDetailsById = async (req, res, next) => {
  try {
    const { id } = req?.params ?? {};
    if (!id) {
     throw new ValidationError("PlantDetails ID is required.")
    }

    const {
      plant,
      scientificName,
      specialty,
      careInfo,
      growthTips,
      bloomSeason,
      origin,
      potRecommendation,
    } = req?.body ?? {};

    const updatedBy = req?.user?._id || req?.user?.id;

    // Check if record exists
    const existingRecord = await PlantDetailsModel.findById(id);
    if (!existingRecord) {
      throw new NotFoundError("Plant details not found.")
    }

    // Prevent duplicate plant link
    if (plant && plant?.toString() !== existingRecord.plant?.toString()) {
      const duplicate = await PlantDetailsModel.findOne({ plant });
      if (duplicate) {
       throw new ConflictError("Plant details already exist for this plant.")
      }
    }

    // Build update payload safely
    const updatePayload = {
      plant: plant ?? existingRecord.plant,
      scientificName: scientificName?.trim() ?? existingRecord.scientificName,
      specialty: specialty?.trim() ?? existingRecord.specialty,
      careInfo: {
        waterFrequency: careInfo?.waterFrequency ?? existingRecord.careInfo?.waterFrequency,
        sunlight: careInfo?.sunlight ?? existingRecord.careInfo?.sunlight,
        temperatureRange: careInfo?.temperatureRange ?? existingRecord.careInfo?.temperatureRange,
        humidityLevel: careInfo?.humidityLevel ?? existingRecord.careInfo?.humidityLevel,
        soilType: careInfo?.soilType ?? existingRecord.careInfo?.soilType,
        fertilizer: careInfo?.fertilizer ?? existingRecord.careInfo?.fertilizer,
        repottingFrequency: careInfo?.repottingFrequency ?? existingRecord.careInfo?.repottingFrequency,
        pestControlTips: careInfo?.pestControlTips ?? existingRecord.careInfo?.pestControlTips,
        toxicity:
          typeof careInfo?.toxicity === "boolean"
            ? careInfo.toxicity
            : existingRecord.careInfo?.toxicity,
      },
      growthTips: growthTips?.trim() ?? existingRecord.growthTips,
      bloomSeason: bloomSeason?.trim() ?? existingRecord.bloomSeason,
      origin: origin?.trim() ?? existingRecord.origin,
      potRecommendation: potRecommendation?.trim() ?? existingRecord.potRecommendation,
      updatedBy,
    };

    const updatedDetails = await PlantDetailsModel.findByIdAndUpdate(
      id,
      { $set: updatePayload },
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: "Plant details updated successfully.",
      data: updatedDetails,
    });
  } catch (error) {
    next(error)
  }
};

export const getAllPlantDetails = async (req, res, next) => {
  try {
    const page = parseInt(req?.query?.page) || 1;
    const limit = parseInt(req?.query?.limit) || 10;
    const search = req?.query?.search?.trim() ?? "";

    const query = {};

    // Allow search by specialty or scientificName
    if (search) {
      query.$or = [
        { specialty: { $regex: search, $options: "i" } },
        { scientificName: { $regex: search, $options: "i" } },
      ];
    }

    const totalDocs = await PlantDetailsModel.countDocuments(query);
    const totalPages = Math.ceil(totalDocs / limit);
    const skip = (page - 1) * limit;

    const plantDetails = await PlantDetailsModel.find(query)
      .populate("plant", "name bannerImg")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    return res.status(200).json({
      success: true,
      message: "Plant details fetched successfully.",
      pagination: {
        totalDocs,
        totalPages,
        currentPage: page,
        limit,
      },
      data: plantDetails,
    });
  } catch (error) {
   next(error)
  }
};


export const getPlantDetailsById = async (req, res, next) => {
  try {
    const { id } = req?.params ?? {};

    const plantDetail = await PlantDetailsModel.findById(id)
      .populate("plant", "name bannerImg")
      .populate("potRecommendation","name bannerImg description rating")
      .lean();

    if (!plantDetail) {
      throw new NotFoundError("Plant details not found.")
    }

    return res.status(200).json({
      success: true,
      message: "Plant details fetched successfully.",
      data: plantDetail,
    });
  } catch (error) {
    next(error)
  }
};

export const deletePlantDetailsById = async (req, res, next) => {
  try {
    const { id } = req?.params ?? {};

    // Find and delete document
    const deletedDoc = await PlantDetailsModel.findByIdAndDelete(id).lean();

    if (!deletedDoc) {
      throw new NotFoundError("Plant details not found.")
    }

    return res.status(200).json({
      success: true,
      message: "Plant details deleted successfully.",
      data: deletedDoc,
    });
  } catch (error) {
    next(error)
  }
};