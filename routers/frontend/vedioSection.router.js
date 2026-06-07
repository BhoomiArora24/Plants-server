import express from 'express'
import authAdmin from '../../middleware/authAdmin.js';
import { uploadVideoSection } from '../../middleware/multer.js';
import { addVideoSection, getVideoSection, updateVideoSection } from '../../controllers/frontend/videosection.controler.js';

const videoSectionRouter = express.Router();

videoSectionRouter.post('/add',authAdmin,uploadVideoSection,addVideoSection);
videoSectionRouter.post('/update/:id',authAdmin,uploadVideoSection,updateVideoSection)
videoSectionRouter.get('/get',getVideoSection)

export default videoSectionRouter;