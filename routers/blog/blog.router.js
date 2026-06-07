import express from "express";
import {
  addBlog,
  getAllBlogs,
  getBlogBySlug,
  updateBlog,
  deleteBlog,
} from "../../controllers/blog/blog.controller.js";
import authAdmin from "../../middleware/authAdmin.js";
import upload from "../../middleware/multer.js";
import { createBlogValidation } from "../../middleware/validators/blogValidator.js";
import parseJSONFields from "../../middleware/parseData.middleware.js";

const blogRouter = express.Router();

blogRouter.post("/", authAdmin, upload.single('banner') ,parseJSONFields( ["tableOfContents",
    "sections",
    "overallRecommendations",
    "browseOtherTopics",
    "tags"]),createBlogValidation, addBlog);
blogRouter.get("/get", getAllBlogs);
blogRouter.get("/:slug", getBlogBySlug);
blogRouter.post("/edit/:id", authAdmin, upload.single('banner'), updateBlog);
blogRouter.delete("/delete/:id", authAdmin, deleteBlog);

export default blogRouter;
