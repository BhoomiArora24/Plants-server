import express from 'express'
import { uploadBannerImages } from '../../middleware/multer.js';
import { addHeroImg, deleteHeroImg, getAllHeroImgs, updateHeroImg } from '../../controllers/frontend/heroImg.controller.js';
import authAdmin from '../../middleware/authAdmin.js';

const heroImgRouter = express.Router();

heroImgRouter.post('/add-img',authAdmin,uploadBannerImages,addHeroImg);
heroImgRouter.get('/get-all',getAllHeroImgs);
heroImgRouter.post('/edit/:id',authAdmin,uploadBannerImages,updateHeroImg);
heroImgRouter.delete('/delete/:id',authAdmin,deleteHeroImg);

export default heroImgRouter;