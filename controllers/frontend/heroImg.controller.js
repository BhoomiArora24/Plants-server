import heroImgModel from "../../models/frontend/heroImg.model.js";
import { v2 as cloudinary } from "cloudinary";
import { NotFoundError } from "../../utils/customError.js";

export const addHeroImg = async (req, res, next) => {
  try {
    const heroImgFiles = req.files;
    const uploadedUrls = [];

    for (const file of heroImgFiles) {
      const result = await cloudinary.uploader.upload(file.path);
      uploadedUrls.push(result.secure_url);
    }

    const newHeroImg = await heroImgModel.create({
      heroImg: uploadedUrls,
      createdBy: req.user?.id,
    });

    return res.status(201).json({
      success: true,
      message: "Hero images uploaded and saved successfully.",
      data: newHeroImg,
    });
  } catch (error) {
    next(error)
  }
};

export const getAllHeroImgs = async (req, res, next) => {
  try {
    const images = await heroImgModel.find().lean();

    return res.status(200).json({
      success: true,
      data: images,
    });

  } catch (error) {
    next(error)
  }
};

export const updateHeroImg = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updatedBy = req.user?.id;

    if (!req.files || req.files.length !== 6) {
      throw new NotFoundError("Exactly 6 image files are required for update")
    }

    // Check if record exists
    const existing = await heroImgModel.findById(id);
    if (!existing) {
      throw new NotFoundError("Hero image record not found")
    }
    const uploadedUrls = [];
    for (const file of req.files) {
      const upload = await cloudinary.uploader.upload(file.path, {
        folder: "website/hero",
        resource_type: "image",
      });
      uploadedUrls.push(upload.secure_url);
    }

    const updatedHeroImg = await heroImgModel.findByIdAndUpdate(
      id,
      {
        heroImg: uploadedUrls,
        updatedBy,
      },
      { new: true}
    );

    return res.status(200).json({
      success: true,
      message: "Hero images updated successfully.",
      data: updatedHeroImg,
    });
  } catch (error) {
     next(error)
  }
};

export const deleteHeroImg = async (req, res, next) => {
  try {
    const { id } = req.params;

    const heroRecord = await heroImgModel.findById(id);
    if (!heroRecord) {
      throw new NotFoundError("Hero image record not found")
    }

    await heroRecord.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Hero image set deleted successfully.",
    });
  } catch (error) {
    next(error)
  }
};
