import { uploadVideoToCloudinary } from "../../helpers/cloudinary.helper.js";
import VideoSection from "../../models/frontend/videoSection.model.js";
import { BadRequestError,NotFoundError  } from "../../utils/customError.js";

export const addVideoSection = async (req, res, next) => {
  try {
    const { header, description } = req?.body ||{};
    const userId=req?.user?.id || req?.user?._id;

    // Validate required fields
    if (!header || !description) {
      throw new BadRequestError("Header and Description are required");
    }

    // Validate video files
    const videoFiles = req.files?.videos ?? [];
    if (!videoFiles.length) throw new BadRequestError("At least one video is required");
    if (videoFiles.length > 4) throw new BadRequestError("You can upload a maximum of 4 videos");

    // Upload videos to Cloudinary
    const uploadedVideos = [];
    for (const file of videoFiles) {
      const videoUrl = await uploadVideoToCloudinary(file, "video", "video_sections");
      uploadedVideos.push(videoUrl);
    }

    

    // Save to DB
    const newSection = await VideoSection.create({
      header,
      description,
      videos: uploadedVideos,
      createdBy: userId,
      updatedBy: userId,
    });

    return res.status(201).json({
      success: true,
      message: "Video section created successfully",
      data: newSection,
    });
  } catch (err) {
    next(err);
  }
};

export const updateVideoSection = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { header, description } = req?.body || {};
    const { files } = req;
    const userId = req?.user?.id || req?.user?._id;

    // Find existing section
    const existingSection = await VideoSection.findById(id);
    if (!existingSection) throw new NotFoundError("Video section not found");

    const updateData = {};

    if (header) updateData.header = header;
    if (description) updateData.description = description;

    // Handle video uploads (replace or append)
    if (files?.videos?.length) {
      const uploadedVideos = [];
      for (const file of files.videos) {
        const videoUrl = await uploadVideoToCloudinary(file, "video", "video_sections");
        uploadedVideos.push(videoUrl);
      }
      updateData.videos = uploadedVideos;;
    }

    updateData.updatedBy = userId;

    // Update record
    const updatedSection = await VideoSection.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    return res.status(200).json({
      success: true,
      message: "Video section updated successfully",
      data: updatedSection,
    });
  } catch (err) {
    next(err);
  }
};
export const getVideoSection = async (req, res, next) => {
  try {
    const section = await VideoSection.findOne()
      .sort({ updatedAt: -1 }) 
      .lean();
    return res.status(200).json({
      success: true,
      message: "Video section fetched successfully",
      data: section,
    });
  } catch (err) {
    next(err);
  }
};