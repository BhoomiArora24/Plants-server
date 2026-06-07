import express from 'express';
import authUser from '../../middleware/auth.js';
import { requestStockAlert } from '../../controllers/notification/notify.controller.js';

const notifyRouter = express.Router();

notifyRouter.post('/add', authUser, requestStockAlert);

export default notifyRouter;