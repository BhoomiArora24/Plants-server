import { v2 as cloudinary } from "cloudinary";
import streamifier from "streamifier";

export const uploadToCloudinary = async (files, folder = "products") => {
  if (!files) return [];
  const arr = Array.isArray(files) ? files : [files];
  const uploaded = [];

  for (const file of arr) {
    const result = await cloudinary.uploader.upload(file.path, {
      folder,
      resource_type: "image",
    });
    uploaded.push(result.secure_url);
  }
  return uploaded;
};

export const uploadVideoToCloudinary = (file, resourceType = "image", folder = "uploads") => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: resourceType, folder },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      }
    );
    streamifier.createReadStream(file.buffer).pipe(stream);
  });
};
