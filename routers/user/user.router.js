import express from 'express'
import { getProfile, updateProfile } from '../../controllers/user/user.controller.js';
import upload from '../../middleware/multer.js';

const userRouter=express.Router();

userRouter.get('/get-profile',getProfile);
userRouter.post('/update-profile',upload.single('image'),updateProfile)

export default userRouter;
