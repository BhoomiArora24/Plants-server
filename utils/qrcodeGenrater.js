import QRCode from "qrcode";
import qrCodeModel from "../models/qrcode/qrCode.js";

export const generateQrForPlant = async (itemId) => {
  try {
    const guideUrl = `http://localhost:5173/products/edit-item/${itemId}`;

    const qrCodeData = await QRCode.toDataURL(guideUrl);
    console.log(qrCodeData)
    // Save to DB
    const qrCodeDoc = await qrCodeModel.create({
      qrCode: qrCodeData
    });

    return qrCodeDoc;
  } catch (error) {
    console.error("QR generation error:", error.message);
    throw new Error("Failed to generate QR code");
  }
};
