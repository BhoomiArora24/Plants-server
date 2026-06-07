import express from 'express'
import { getHeaderData, getOrdersByCategory, getOrdersByMonth } from '../../controllers/Analytics/headerData.controller.js';

const headerDataRouter = express.Router();

headerDataRouter.get('/data',getHeaderData);
headerDataRouter.get('/data-by-category',getOrdersByCategory);
headerDataRouter.get('/data-by-month',getOrdersByMonth);

export default headerDataRouter;