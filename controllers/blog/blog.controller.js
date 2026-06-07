import { safeParse } from "../../helpers/safeparse.helper.js";
import Blog from "../../models/blog/blog.model.js";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from "../../utils/customError.js";
import { v2 as cloudinary } from "cloudinary";


export const addBlog = async (req, res, next) => {
  try {
    const { title, mainCategory, description } = req?.body ?? {};
    const createdBy = req?.user?.id||req?.user?._id;

    // Prevent duplicate titles
    const existingBlog = await Blog.findOne({ title }).lean();
    if (existingBlog) {
      throw new ConflictError("A blog with this title already exists.");
    }

    // Parse JSON-based fields (from FormData)
    const tableOfContents = safeParse(req?.body?.tableOfContents);
    const sections = safeParse(req?.body?.sections);
    const overallRecommendations = safeParse(req?.body?.overallRecommendations);
    const browseOtherTopics = safeParse(req?.body?.browseOtherTopics);
    const tags = safeParse(req?.body?.tags);

    // Handle banner upload (image file)
    let bannerImage = null;

    if (req?.file) {
      try {
        const uploadResult = await cloudinary.uploader.upload(req.file.path, {
          folder: "blogs",
          resource_type: "image",
        });
        bannerImage = uploadResult?.secure_url;
      } catch (err) {
        throw new BadRequestError("Banner image upload failed. Please try again.");
      }
    }

    // Create new blog
    const newBlog = await Blog.create({
      title,
      mainCategory,
      description,
      tableOfContents,
      sections,
      overallRecommendations,
      browseOtherTopics,
      tags,
      bannerImage,
      createdBy,
    });

    return res.status(201).json({
      success: true,
      message: "Blog created successfully.",
      data: newBlog,
    });
  } catch (error) {
    console.error("Error creating blog:", error);
    next(error);
  }
};

// Get all blogs (with pagination)
export const getAllBlogs = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page ?? 1);
    const limit = parseInt(req.query.limit ?? 10);
    const skip = (page - 1) * limit;

    const blogs = await Blog.find()
      .populate(
        "sections.recommendedProducts",
        "name bannerImg offerPrice sellingPrice"
      )
      .populate(
        "overallRecommendations",
        "name bannerImg offerPrice sellingPrice"
      )
      .populate(
        "browseOtherTopics"
      )
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Blog.countDocuments();

    return res.status(200).json({
      success: true,
      count: blogs.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      data: blogs,
    });
  } catch (error) {
    next(error);
  }
};

// Get single blog by slug
export const getBlogBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const blog = await Blog.findOne({ slug })
      .populate(
        "sections.recommendedProducts",
        "name bannerImg offerPrice sellingPrice"
      )
      .populate(
        "overallRecommendations",
        "name bannerImg offerPrice sellingPrice"
      )
      .populate(
        "browseOtherTopics"
      );

    if (!blog) throw new NotFoundError("Blog not found");

    return res.status(200).json({ success: true, data: blog });
  } catch (error) {
    next(error);
  }
};

export const updateBlog = async (req, res, next) => {
  try {
    const blogId = req?.params?.id;
    if (!blogId) throw new BadRequestError("Blog ID is required.");

    const blog = await Blog.findById(blogId);
    if (!blog) throw new NotFoundError("Blog not found.");

    // Extract update data
    const {
      title,
      mainCategory,
      description,
      tableOfContents,
      sections,
      overallRecommendations,
      browseOtherTopics,
      tags,
    } = req?.body ?? {};

    //  Prepare update object
    const updateData = {};

    if (title) updateData.title = title;
    if (mainCategory) updateData.mainCategory = mainCategory;
    if (description) updateData.description = description;
    if (tableOfContents) updateData.tableOfContents = safeParse(tableOfContents);
    if (sections) updateData.sections = safeParse(sections);
    if (overallRecommendations) updateData.overallRecommendations = safeParse(overallRecommendations);
    if (browseOtherTopics) updateData.browseOtherTopics = safeParse(browseOtherTopics);
    if (tags) updateData.tags = safeParse(tags);

    //  Handle banner update (single file upload)
    if (req?.file) {
      try {
        const uploaded = await cloudinary.uploader.upload(req.file.path, {
          folder: "blogs",
          resource_type: "image",
        });
        updateData.bannerImage = uploaded?.secure_url;
      } catch (uploadErr) {
        throw new BadRequestError("Failed to upload new banner image. Please try again.");
      }
    }

    // Update blog safely
    Object.assign(blog, updateData);
    await blog.save();

    return res.status(200).json({
      success: true,
      message: "Blog updated successfully.",
      data: blog,
    });
  } catch (error) {
    console.error("Error updating blog:", error);
    next(error);
  }
};


//  Delete blog
export const deleteBlog = async (req, res, next) => {
  try {
    const { id } = req.params;
    const blog = await Blog.findByIdAndDelete(id);

    if (!blog) throw new NotFoundError("Blog not found");

    return res.status(200).json({
      success: true,
      message: "Blog deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
