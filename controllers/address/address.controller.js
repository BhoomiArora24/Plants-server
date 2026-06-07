import addressModel from "../../models/auth/address.model.js";
import axios from "axios";
import { BadRequestError, NotFoundError } from "../../utils/customError.js";
export const addAddress = async (req, res, next) => {
  try {
    const userId = req?.user?.id || req?.user?._id;

    if (!userId) throw new UnauthorizedError("Unauthorized");

    const {
      fullName,
      phoneNumber,
      alternateNumber,
      street,
      city,
      state,
      postalCode,
      landmark,
      addressType,
      isDefault,
      lat,
      lon
    } = req?.body || {};

    // Prevent same phone numbers
    if (phoneNumber && alternateNumber && phoneNumber === alternateNumber) {
      throw new BadRequestError("Phone and alternate number can’t be the same");
    }

    if (isDefault) {
      await addressModel.updateMany({ userId }, { isDefault: false });
    }

    // Create new address object
    const newAddress = new addressModel({
      userId,
      fullName,
      phoneNumber,
      alternateNumber,
      street,
      city,
      state,
      postalCode,
      landmark,
      addressType,
      isDefault: !!isDefault,
      lat: lat !== undefined && lat !== null ? Number(lat) : null,
      lon: lon !== undefined && lon !== null ? Number(lon) : null,
    });

    await newAddress.save();

    return res.status(201).json({
      success: true,
      message: "Address added successfully",
      address: newAddress,
    });
  } catch (error) {
    next(error);
  }
};

// Get Addresses
export const getMyAddresses = async (req, res, next) => {
  try {
    const userId = req?.user?.id || req?.user?._id;
    if (!userId) throw new UnauthorizedError("Unauthorized");
    const addresses = await addressModel.find({ userId });

    res.status(200).json({
      success: true,
      message: "Addresses fetched successfully",
      addresses,
    });
  } catch (error) {
    next(error);
  }
};

export const getAddressById = async (req, res, next) => {
  try {
    const userId = req?.user?.id || req?.user?._id;
    if (!userId) throw new UnauthorizedError("Unauthorized");
    const { id } = req?.params;

    const address = await addressModel.findOne({ _id: id, userId });

    res.status(200).json({
      success: true,
      message: "Address fetched successfully",
      address,
    });
  } catch (error) {
    next(error);
  }
};
 
export const updateAddress = async (req, res, next) => {
  try {
    const userId = req?.user?.id || req?.user?._id;
    const { id } = req?.params;

    if (!userId) throw new UnauthorizedError("Unauthorized");

    // Whitelist allowed fields to update
    const {
      fullName,
      phoneNumber,
      alternateNumber,
      street,
      city,
      state,
      postalCode,
      landmark,
      addressType,
      isDefault,
      lat,
      lon
    } = req?.body || {};

    // Build update object safely
    const updatedData = {
      ...(fullName && { fullName }),
      ...(phoneNumber && { phoneNumber }),
      ...(alternateNumber && { alternateNumber }),
      ...(street && { street }),
      ...(city && { city }),
      ...(state && { state }),
      ...(postalCode && { postalCode }),
      ...(landmark && { landmark }),
      ...(addressType && { addressType }),
      ...(typeof isDefault !== "undefined" && { isDefault: !!isDefault }),
      ...(lat !== undefined && lat !== null && { lat: Number(lat) }),
      ...(lon !== undefined && lon !== null && { lon: Number(lon) }),
    };

    if (isDefault) {
      await addressModel.updateMany({ userId }, { isDefault: false });
    }

    const address = await addressModel.findOneAndUpdate(
      { _id: id, userId },
      updatedData,
      { new: true }
    );

    if (!address) throw new NotFoundError("Address not found");

    return res.status(200).json({
      success: true,
      message: "Address updated successfully",
      address,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteAddress = async (req, res, next) => {
  try {
    const userId = req?.user?.id || req?.user?._id;
    if (!userId) throw new UnauthorizedError("Unauthorized");
    const { id } = req?.params;

    const address = await addressModel.findOneAndDelete({ _id: id, userId });

    if (!address) {
      throw new NotFoundError("Address not found");
    }

    res.status(200).json({
      success: true,
      message: "Address deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const setDefaultAddress = async (req, res, next) => {
  try {
    const userId = req?.user?.id || req?.user?._id;
    if (!userId) throw new UnauthorizedError("Unauthorized");
    const { id } = req?.params;

    await addressModel.updateMany({ userId }, { $set: { isDefault: false } });

    const updatedAddress = await addressModel.findOneAndUpdate(
      { _id: id, userId },
      { $set: { isDefault: true } },
      { new: true }
    );

    if (!address) {
      throw new NotFoundError("Address not found");
    }

    res.status(200).json({
      success: true,
      message: "Default address set successfully",
      address: updatedAddress,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

//get city
export const getCity = async (req, res, next) => {
  const userId = req?.user?.id || req?.user?._id;
  if (!userId) throw new UnauthorizedError("Unauthorized");
  const pin = req?.params?.pin?.trim();
  console.log("PIN requested:", pin);
  if (!pin) return res.status(400).json({ error: "PIN code required" });

  try {
    const { data } = await axios.get(
      `https://api.postalpincode.in/pincode/${pin}`
    );
    const info = data[0];
    if (info.Status !== "Success") {
      throw new BadRequestError("Invalid PIN")
    }

    const office = info.PostOffice[0];
    res.json({
      city: office.District,
      state: office.State,
    });
  } catch (error) {
    if (error?.response?.status === 404) {
      throw new NotFoundError("Invalid PIN");
    }
    next(error);
  }
};
export const reverseGeocode = async (req, res, next) => {
  const { lat, lon } = req?.query;
  const API_KEY = process.env.LOCATIONIQ_API_KEY;

  if (!lat || !lon) {
    return res
      .status(400)
      .json({ error: "Latitude and longitude are required" });
  }

  try {
    const response = await axios.get(`https://us1.locationiq.com/v1/reverse`, {
      params: {
        key: API_KEY,
        lat,
        lon,
        format:"json",
      },
    });

    // You can return the full response or just address info
    res.status(200).json(response.data);
  } catch (error) {
    console.error("Reverse geocode error:", error.message);
    next(error);
  }
};
