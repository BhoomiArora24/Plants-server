import employeModel from "../../models/employe/employe.model.js";
import { UnauthorizedError, NotFoundError } from "../../utils/customError.js";
import { v2 as cloudinary } from "cloudinary";

export const getEmployeProfile = async (req, res, next) => {
  try {
    console.log("hello")
    const userId = req?.user?.id || req?.user?._id;
    console.log(userId);
    if (!userId) {
      throw new UnauthorizedError();
    }
    const user = await employeModel.findById(userId).select("-password");
    console.log(user)
    res.status(200).json({ success: true, message: "Successfull", user });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const userId = req?.user?.id || req?.user?._id;
    if (!userId) {
      throw new UnauthorizedError();
    }
    const { contact } = req?.body || {};
    const image = req?.file;
    const updateData = {};
    if(contact){
        updateData.contact=contact;
    }
    if (image) {
      const imageUpload = await cloudinary.uploader.upload(image.path, {
        resource_type: "image",
      });
      updateData.image = imageUpload?.secure_url;
    }
    
    const user = await employeModel.findByIdAndUpdate(userId,updateData,{new:true}).select("-password");
    if(!user){
        throw new NotFoundError("User not found")
    }
    res.status(200).json({success:true,messages:"Profile updated successfully",user})
  } catch (error) {
    next(error);
  }
};
