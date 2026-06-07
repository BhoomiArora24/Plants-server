import express from 'express'
import { addReview, approveReview, deleteReview, getAllReviews, getApprovedReview, getReviewById } from '../../controllers/rating/review.controller.js';
import upload from '../../middleware/multer.js';
import authUser from '../../middleware/auth.js';
import authAdmin from '../../middleware/authAdmin.js';

const reviewRouter = express.Router();

reviewRouter.post('/add-review',authUser,upload.single('image'),addReview);
reviewRouter.get('/get-all',getAllReviews);
reviewRouter.get('/get-by/:id',getReviewById);
reviewRouter.post('/aprove/:id',authAdmin,approveReview)
reviewRouter.delete('/delete/:id',authAdmin,deleteReview);
reviewRouter.get('/approve-review',getApprovedReview)

export default reviewRouter;