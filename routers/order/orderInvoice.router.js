import express from "express";
import { downloadOrderInvoice } from "../../controllers/order/orderInvoice.controller.js";

const orderInvoiceRouter = express.Router();

// GET /api/order/invoice/:orderId/download
orderInvoiceRouter.get("/invoice/:orderId/download", downloadOrderInvoice);

export default orderInvoiceRouter;
