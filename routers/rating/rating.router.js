import express from 'express';
import { addRating, deleteRating, getAllRatings, getRatingByItem, getRatingsByUser, likeRating, updateRating } from '../../controllers/rating/rating.controller.js';
import { uploadBannerImages } from '../../middleware/multer.js';
import authUser from '../../middleware/auth.js';

const ratingRouter = express.Router();

ratingRouter.post('/add',authUser,uploadBannerImages,addRating);
ratingRouter.post('/edit/:ratingId',authUser,uploadBannerImages,updateRating);
ratingRouter.get('/get-all',getAllRatings);
ratingRouter.post('/delete/:ratingId',authUser,deleteRating);
ratingRouter.get('/get-user',authUser,getRatingsByUser);
ratingRouter.get('/get-item/:itemId',getRatingByItem);
ratingRouter.post('/like/:ratingId',authUser,likeRating)

export default ratingRouter;