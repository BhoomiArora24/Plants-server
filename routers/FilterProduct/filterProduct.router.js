import express from 'express';
import { searchProducts } from '../../controllers/FilterProduct/FilterProduct.controller.js';

const filterRouter = express.Router();

filterRouter.get('/search',searchProducts)

export default filterRouter