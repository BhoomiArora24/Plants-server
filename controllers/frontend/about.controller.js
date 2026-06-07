import aboutModel from "../../models/frontend/about.model.js";
import categoryModel from "../../models/product/category.product.js"; 
import { v2 as cloudinary } from "cloudinary";
import { ConflictError, NotFoundError, ValidationError } from "../../utils/customError.js";

export const addAbout = async (req, res, next) => {
  try {
    const { header, ourStory, category } = req.body ?? {};
    const createdBy = req?.user?.id;

    // Empty JSON validation
    if (!header || !ourStory || !category) {
      return res.status(400).json({
        success: false,
        message: "Header, ourStory, and category fields are required.",
      });
    }

    //  Upload Header Image
    let uploadedHeaderImg = "";
    if (req?.files?.headerImg?.[0]) {
      const uploadRes = await cloudinary.uploader.upload(
        req.files.headerImg[0].path,
        { folder: "about/header" }
      );
      uploadedHeaderImg = uploadRes.secure_url;
    } else {
      throw new ValidationError("Header Image are required")
    }

    // Upload Our Story Images
    const storyImages = [];
    if (req?.files?.ourStory && req.files.ourStory.length > 0) {
      for (const file of req.files.ourStory) {
        const uploadRes = await cloudinary.uploader.upload(file.path, {
          folder: "about/ourStory",
        });
        storyImages.push(uploadRes.secure_url);
      }
    } else {
      throw new ValidationError("At least one story image required")
    }

    // Parse category array safely (handle JSON string or object)
    const parsedCategories =
      typeof category === "string" ? JSON.parse(category) : category;

    if (!Array.isArray(parsedCategories) || parsedCategories.length === 0) {
       throw new ValidationError("Category array is required")
    }

    // Validate category names in DB
    const categoryNames = parsedCategories
      .map((c) => c?.name?.trim())
      .filter(Boolean);

    const existingCategories = await categoryModel
      .find({ category: { $in: categoryNames } })
      .select("category");

    const existingNames = existingCategories.map((c) => c.category);
    const missing = categoryNames.filter((n) => !existingNames.includes(n));

    if (missing.length > 0) {
      throw new ValidationError(`Invalid category name(s): ${missing.join(", ")}`)
    }

    //  Upload category-wise images
    const processedCategories = [];
    for (let i = 0; i < parsedCategories.length; i++) {
      const cat = parsedCategories[i];
      let uploadedCatImg = "";

      // Each category image should match order of category array
      if (req?.files?.categoryImg?.[i]) {
        const uploadRes = await cloudinary.uploader.upload(
          req.files.categoryImg[i].path,
          { folder: "about/category" }
        );
        uploadedCatImg = uploadRes.secure_url;
      }

      processedCategories.push({
        name: cat.name,
        categoryImg: uploadedCatImg,
      });
    }

    //  Only one About section allowed
    const existingAbout = await aboutModel.findOne();
    if (existingAbout) {
      throw new ConflictError("About section already exists. Please update instead of creating a new one.")
    }

    //  Create About section
    const about = await aboutModel.create({
      header,
      headerImg: uploadedHeaderImg,
      ourStory: storyImages,
      category: processedCategories,
      createdBy,
    });

    return res.status(201).json({
      success: true,
      message: "About section created successfully.",
      data: about,
    });
  } catch (error) {
    next(error)
  }
};
export const editAbout = async (req, res, next) => {
  try {
    const { id } = req?.params ?? {};
    const body = req?.body ?? {};
    const updatedBy = req?.user?.id;
    
    // Validate Body
    if (!body && !req.files) {
       throw new NotFoundError("Request body or files cannot be empty")
    }

    // Find existing about document
    const existingAbout = await aboutModel.findById(id);
    if (!existingAbout) {
      throw new NotFoundError("About section not found")
    }

    const { header,  category } = body;
    const updatedFields = {};

    // Update Header (text)
    if (header) updatedFields.header = header;

    //  Header Image Upload (if new image uploaded)
    if (req?.files?.headerImg?.[0]) {
      const uploadRes = await cloudinary.uploader.upload(
        req.files.headerImg[0].path,
        { folder: "about/header" }
      );
      updatedFields.headerImg = uploadRes.secure_url;
    }

    //  Our Story Images (append or replace)
    let updatedStoryImgs = existingAbout.ourStory || [];
    if (req?.files?.ourStory && req.files.ourStory.length > 0) {
      const newStoryImgs = [];
      for (const file of req.files.ourStory) {
        const uploadRes = await cloudinary.uploader.upload(file.path, {
          folder: "about/ourStory",
        });
        newStoryImgs.push(uploadRes.secure_url);
      }
      updatedStoryImgs = [...updatedStoryImgs, ...newStoryImgs]; // append instead of replace
      updatedFields.ourStory = updatedStoryImgs;
    }

    //  Category validation (if provided)
    let processedCategories = existingAbout.category || [];

    if (category) {
      const parsedCategories =
        typeof category === "string" ? JSON.parse(category) : category;

      if (!Array.isArray(parsedCategories) || parsedCategories.length === 0) {
        throw new ValidationError("Category array must not be empty")
      }

      const categoryNames = parsedCategories
        .map((c) => c?.name?.trim())
        .filter(Boolean);

      const existingCategories = await categoryModel
        .find({ category: { $in: categoryNames } })
        .select("category");

      const existingNames = existingCategories.map((c) => c.category);
      const missing = categoryNames.filter((n) => !existingNames.includes(n));

      if (missing.length > 0) {
       throw new ValidationError(`Invalid category name(s): ${missing.join(", ")}`)
      }

      // Upload category images (replace if new ones uploaded)
      const updatedCategories = [];
      for (let i = 0; i < parsedCategories.length; i++) {
        const cat = parsedCategories[i];
        let catImgUrl = processedCategories?.[i]?.categoryImg || "";

        if (req?.files?.categoryImg?.[i]) {
          const uploadRes = await cloudinary.uploader.upload(
            req.files.categoryImg[i].path,
            { folder: "about/category" }
          );
          catImgUrl = uploadRes.secure_url;
        }

        updatedCategories.push({
          name: cat.name,
          categoryImg: catImgUrl,
        });
      }

      updatedFields.category = updatedCategories;
    }

    //  Update metadata
    updatedFields.updatedBy = updatedBy;

    //  Update in DB
    const updatedAbout = await aboutModel.findByIdAndUpdate(id, updatedFields, {
      new: true,
      runValidators: true,
    });

    return res.status(200).json({
      success: true,
      message: "About section updated successfully.",
      data: updatedAbout,
    });
  } catch (error) {
   next(error)
  }
};

export const getAllAbout = async (req, res, next) => {
  try {
    const abouts = await aboutModel
      .find()
      .sort({ updatedAt: -1 });
  

    return res.status(200).json({
      success: true,
      message: "All About sections fetched successfully.",
      data: abouts,
    });
  } catch (error) {
    next(error)
  }
};

export const deleteAbout = async (req, res, next) => {
  try {
    const { id } = req?.params ?? {};

    const about = await aboutModel.findById(id);
    if (!about) {
     throw new NotFoundError("Not found")
    }

    // Delete the document
    await aboutModel.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "About section deleted successfully.",
    });
  } catch (error) {
   next(error)
  }
};
