import express from 'express'
import { addPassword, employeLogin, employeRegistration, forgotPassword, logoutEmploye, refreshAccessToken, verifyOtp } from '../../controllers/employe/auth.controller.js';
import { handleValidation, validateEmployee } from '../../middleware/validators/employeValidator.js';

const employeRouter = express.Router();

employeRouter.post('/register',validateEmployee,handleValidation,employeRegistration);
employeRouter.post('/login',employeLogin);
employeRouter.post('/logout',logoutEmploye);
employeRouter.post('/refresh',refreshAccessToken);
employeRouter.post('/forgot-pass',forgotPassword);
employeRouter.post('/verify-otp',verifyOtp);
employeRouter.post('/new-pass',addPassword);

export default employeRouter;