import VendorModel from "../../models/vender/vender.model.js";
import {
  BadRequestError,
  NotFoundError,
  UnauthorizedError,
} from "../../utils/customError.js";

const addVendor = async (req, res, next) => {
  try {
    const userId = req?.user?.id || req?.user?._id;
    if (!userId) {
      throw new UnauthorizedError("Unauthorized");
    }
    let {
      vendorName,
      vendorEmail,
      vendorPhone,
      GSTNumber,
      address,
      city,
      state,
      dueAmount,
    } = req?.body || {};

    if (vendorEmail) {
      vendorEmail = vendorEmail?.trim().toLowerCase();
    }

    const existingVendor = await VendorModel.findOne({
      $or: [{ vendorEmail }, { vendorPhone }],
    });

    if (existingVendor) {
      throw new BadRequestError("Vender already exist");
    }

    const vendor = await VendorModel.create({
      vendorName,
      vendorEmail,
      vendorPhone: vendorPhone?.trim(),
      GSTNumber: GSTNumber?.trim(),
      address,
      city: city?.trim(),
      state: state?.trim(),
      dueAmount,
      createdBy: userId,
    });

    return res.status(201).json({
      success: true,
      message: "Vendor created successfully.",
      vendor,
    });
  } catch (error) {
    next(error);
  }
};

const editVendor = async (req, res, next) => {
  try {
    const userId = req?.user?.id || req?.user?._id;
    if (!userId) throw new UnauthorizedError("Unauthorized");
    const { vendorId } = req?.params;
    if (!vendorId) {
      throw new BadRequestError("venderId not found");
    }
    const updateData = req?.body || {};
    if (!updateData) {
      throw new BadRequestError("Update Data not found");
    }

    updateData.updatedBy = userId;

    const vendor = await VendorModel.findByIdAndUpdate(
      vendorId,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!vendor) {
      throw new NotFoundError("Vendor not found");
    }

    return res.status(200).json({
      success: true,
      message: "Vendor updated successfully",
      vendor,
    });
  } catch (error) {
    next(error);
  }
};

const getVendor = async (req, res, next) => {
  try {
    const vendors = await VendorModel.find();

    if (!vendors || vendors.length === 0) {
      throw new NotFoundError("Vendor not found");
    }

    return res.status(200).json({ success: true, vendors });
  } catch (error) {
    next(error);
  }
};

const getVendorById = async (req, res, next) => {
  try {
    const { vendorId } = req?.params;

    if (!vendorId) {
      throw new BadRequestError("Vendor Id not found");
    }

    const vendor = await VendorModel.findById(vendorId);

    if (!vendor) {
      throw new NotFoundError("Vendor not found");
    }

    return res.status(200).json({ success: true, vendor });
  } catch (error) {
    next(error);
  }
};

const deleteVendor = async (req, res, next) => {
  try {
    const vendorId = req?.params?.id;
    if (vendorId) {
      throw new BadRequestError("Vendor id not found");
    }
    await VendorModel.findByIdAndDelete(vendorId);
    res.status(200).json({ success: true, message: "Successfull" });
  } catch (error) {
    next(error);
  }
};

export { addVendor, editVendor, getVendor, getVendorById, deleteVendor };
