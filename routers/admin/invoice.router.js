import express from "express";
import { createInvoiceValidation } from "../../middleware/validators/invoiceValidator.js";
import {
  createInvoice,
  getInvoices,
  getInvoiceById,
  updateInvoice,
  deleteInvoice,
  downloadInvoice,
} from "../../controllers/admin/invoice.controller.js";

const invoiceRouter = express.Router();


invoiceRouter.post("/add",createInvoiceValidation,createInvoice);

invoiceRouter.get("/get-all", getInvoices);

invoiceRouter.get("/get/:id", getInvoiceById);

invoiceRouter.post("/edit/:id",createInvoiceValidation, updateInvoice);

invoiceRouter.delete("/delete/:id", deleteInvoice);

invoiceRouter.get("/:id/download", downloadInvoice);

export default invoiceRouter;
