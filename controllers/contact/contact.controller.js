import contactModel from "../../models/contact/contact.model.js";
import { BadRequestError, NotFoundError, UnauthorizedError, ValidationError } from "../../utils/customError.js";

// controller to add the contact
const addContact = async (req, res, next) => {
  try {
    const userId = req?.user?.id||req?.user?._id;
    if (!userId) throw new UnauthorizedError("Unauthorized")

    const { address, phoneNumber, alternateNumber, email, supportEmail } = req?.body  || {};

    const contactData = new contactModel({
      address,
      phoneNumber,
      alternateNumber, 
      email,
      supportEmail,
      createdBy: userId,
    });

    const contact = await contactData.save();

    return res.status(201).json({
      success: true,
      message: "Contact has been created",
      contact,
    });
  } catch (error) {
    next(error)
  }
};

// Controller to edit the contact
const editContact = async (req, res, next) => {
  try {
     const userId = req?.user?.id||req?.user?._id;
    if (!userId) throw new UnauthorizedError("Unauthorized")
  
    const { address, phoneNumber, alternateNumber, email, supportEmail, contactId } = req.body;

    if (!address || !phoneNumber || !alternateNumber || !email || !supportEmail || !contactId) {
      throw new BadRequestError("Nothing to update")
    }

    const updatedData = {
      address,
      phoneNumber,
      alternateNumber,
      email,
      supportEmail,
      updatedBy: userId,
    };

    const updatedContact = await contactModel.findByIdAndUpdate(
      contactId,
      updatedData,
      { new: true } 
    );

    if (!updatedContact) {
      throw new NotFoundError("No contact")
    }

    return res.status(200).json({
      success: true,
      message: "Contact updated successfully",
      contact: updatedContact,
    });
  } catch (error) {
    next(error)
  }
};


// Controller to get the contact
const getContact = async (req, res, next) => {
  try {

    const contactData = await contactModel.find({});
    return res.status(200).json({ success: true, contact: contactData });

  } catch (error) {
    next(error)
  }
};

export { addContact, editContact, getContact };
