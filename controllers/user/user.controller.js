import userModel from "../../models/auth/auth.model.js";
import { v2 as cloudinary } from "cloudinary";
import { NotFoundError, UnauthorizedError } from "../../utils/customError.js";
import addressModel from "../../models/auth/address.model.js";
import { BadRequestError } from "openai";

export const getProfile = async (req, res, next) => {
  try {
    const userId = req?.params?.id || req?.user?.id;
    console.log(userId);
    if (!userId) throw new UnauthorizedError("Unauthorized");

    let userData = await userModel.findById(userId).select("-password");
    console.log(userData);

    if (!userData) {
      throw new NotFoundError("User not found");
    }
    const addresses = await addressModel.find({ userId });
    res.status(200).json({ success: true, userData, addresses });
  } catch (error) {
    next(error);
  }
};
export const updateProfile = async (req, res, next) => {
  try {
    const userid = req?.user?.id;
    const { name, dob, contact, gender } = req?.body || {};

    const imageFile = req?.file;

    if (!userid) {
      throw new UnauthorizedError();
    }
    if (!contact) {
      throw new NotFoundError("Contact number is required");
    }
    const data = await userModel.findById(userid);
    if (data?.gender && gender) {
      throw new BadRequestError("Gender can't be changed");
    }
    if (data?.dob && dob) {
      throw new BadRequestError("DOB can't be changed");
    }

    // update object
    const updateData = { name, dob, contact, gender };

    if (imageFile) {
      const imageUpload = await cloudinary.uploader.upload(imageFile.path, {
        resource_type: "image",
      });
      updateData.image = imageUpload?.secure_url;
    }

    // update user profile
    const user = await userModel
      .findByIdAndUpdate(userid, updateData, { new: true })
      .select("-password");

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    next(error);
  }
};
