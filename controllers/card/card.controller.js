import cardModel from "../../models/card/card.model.js";
import mongoose from "mongoose";

export const saveCard = async (req, res, next) => {
  try {
    const userId = req.user?._id;
    const { paymentMethodId, cardHolder, cardBrand, last4, expMonth, expYear } = req.body || {};

    // --- Validation ---
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized: User not found" });
    }

    if (!/^[0-9]{4}$/.test(last4)) {
      return res.status(400).json({
        success: false,
        message: "Invalid last 4 digits format",
      });
    }

    // --- Check for duplicate card ---
    const existingCard = await cardModel.findOne({
      userId: new mongoose.Types.ObjectId(userId),
      last4,
      cardBrand,
    });

    if (existingCard) {
      return res.status(200).json({
        success: true,
        message: "Card already exists in your wallet",
        card: existingCard,
      });
    }

    // --- Save new card ---
    const card = await cardModel.create({
      userId,
      cardHolder,
      cardBrand,
      last4,
      expMonth,
      expYear,
      tokenId: paymentMethodId,
      isDefault: false,
    });

    return res.status(201).json({
      success: true,
      message: "Card saved successfully",
      card,
    });
  } catch (error) {
    console.error("Error saving card:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error while saving card",
      error: error.message,
    });
  }
};

export const getAllCards = async (req, res, next) => {
  try {
    const userId = req.user?._id;
    if (!userId)
      return res.status(401).json({ success: false, message: "Unauthorized" });

    const cards = await cardModel.find({ userId }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: cards.length,
      cards,
    });
  } catch (error) {
    console.error("Error fetching cards:", error);
    res.status(500).json({ success: false, message: "Failed to fetch cards" });
  }
};

export const editCard = async (req, res, next) => {
  try {
    const userId = req.user?._id;
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ success: false, message: "Invalid card ID" });

    const { cardHolder, expMonth, expYear, isDefault } = req.body || {};

    const card = await cardModel.findOne({ _id: id, userId });
    if (!card)
      return res.status(404).json({ success: false, message: "Card not found" });

    // Update allowed fields only
    if (cardHolder) card.cardHolder = cardHolder;
    if (expMonth) card.expMonth = expMonth;
    if (expYear) card.expYear = expYear;

    // Set default card logic
    if (typeof isDefault === "boolean" && isDefault) {
      await cardModel.updateMany({ userId }, { $set: { isDefault: false } });
      card.isDefault = true;
    }

    await card.save();

    res.status(200).json({
      success: true,
      message: "Card details updated successfully",
      card,
    });
  } catch (error) {
    console.error("Error updating card:", error);
    res.status(500).json({ success: false, message: "Failed to update card" });
  }
};


export const deleteCard = async (req, res, next) => {
  try {
    const userId = req.user?._id;
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ success: false, message: "Invalid card ID" });

    const deleted = await cardModel.findOneAndDelete({ _id: id, userId });
    if (!deleted)
      return res.status(404).json({ success: false, message: "Card not found or already deleted" });

    res.status(200).json({
      success: true,
      message: "Card deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting card:", error);
    res.status(500).json({ success: false, message: "Failed to delete card" });
  }
};