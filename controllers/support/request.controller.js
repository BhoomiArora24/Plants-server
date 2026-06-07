import Request from "../../models/support/userRequest.model.js";
import { uploadToCloudinary } from "../../helpers/cloudinary.helper.js";
import { BadRequestError, NotFoundError } from "../../utils/customError.js";

export const createRequest = async (req, res, next) => {
  try {
    const { title, description, orderId, type } = req?.body || {};
    const userId = req?.user?.id;

    // req.files for multiple images
    const imageFiles = req?.files;

    let imageUrls = [];

    if (imageFiles && imageFiles.length > 0) {
      imageUrls = await uploadToCloudinary(imageFiles, "user-requests");
    }

    const request = await Request.create({
      user: userId,
      title,
      description,
      image: imageUrls,
      requestType: type,
      createdBy: userId,
      orderId: orderId ? orderId : null,
    });

    res.status(201).json({
      success: true,
      message: "Request created successfully",
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

export const updateRequestStatus = async (req, res, next) => {
  try {
    const requestId = req?.params?.id;
    const { requestStatus } = req?.body || {};
    const adminId = req?.user?.id;

    const allowedStatuses = [
      "pending",
      "in_review",
      "approved",
      "rejected",
      "resolved",
    ];

    if (!allowedStatuses.includes(requestStatus)) {
      throw new BadRequestError("Invalid request status");
    }

    const request = await Request.findById(requestId);

    if (!request) {
      throw new NotFoundError("Request not found");
    }

    request.requestStatus = requestStatus;
    request.updatedBy = adminId;
    await request.save();

    res.status(200).json({
      success: true,
      message: "Request status updated successfully",
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

export const getRequestByUser = async (req, res, next) => {
  try {
    const userId = req?.user?.id;
    const data = await Request.find({ user: userId });
    res.status(200).json({ success: true, message: "Successfull", data });
  } catch (error) {
    next(error);
  }
};

export const getRequest = async (req, res, next) => {
  try {
    const data = await Request.find({});
    res.status(200).json({ success: true, message: "Successfull", data });
  } catch (error) {
    next(error);
  }
};

export const updatePriority = async (req, res, next) => {
  try {
    const id = req?.params?.id;
    const { priority } = req?.body || {};

    const ticket = await Request.findByIdAndUpdate(
      id,
      {
        priority: priority,
      },
      { new: true, runValidators: true }
    );

    if (!ticket) {
      throw new NotFoundError("Data not found");
    }
    res
      .status(200)
      .json({ success: true, message: "Successfull", data: ticket });
  } catch (error) {
    next(error);
  }
};
