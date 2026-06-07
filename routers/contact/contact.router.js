import express from 'express';
import { addContact, editContact, getContact } from '../../controllers/contact/contact.controller.js';
import { contactUsValidator } from '../../middleware/validators/contactUsValidator.js';
import authAdmin from '../../middleware/authAdmin.js';

const contactRouter= express.Router();

contactRouter.post('/add-contact',authAdmin,contactUsValidator,addContact);
contactRouter.post('/edit-contact',authAdmin,contactUsValidator,editContact);
contactRouter.get('/get-contact',getContact)

export default contactRouter;