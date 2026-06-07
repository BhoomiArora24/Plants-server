import itemModel from "../models/product/item.product.js";
import plantModel from "../models/product/plant.product.js";

const DEFAULT_DIM_CM = 10;
const DEFAULT_WEIGHT_G = 500;
const MIN_WEIGHT_G = 100;
const MIN_DIM_CM = 1;

export const calculateShipmentMetrics = async (order) => {
  let totalWeightGrams = 0;
  let totalBreadthCm = 0;
  let maxLengthCm = 0;
  let maxHeightCm = 0;

  for (const item of order.orderItems) {
    let lengthCm = DEFAULT_DIM_CM;
    let breadthCm = DEFAULT_DIM_CM;
    let heightCm = DEFAULT_DIM_CM;
    let weightGramsPerUnit = DEFAULT_WEIGHT_G;

    try {
      // ---------- ITEM ----------
      if (item.type === "item") {
        const product = await itemModel.findById(item.itemDetails.item);
        if (!product) continue;

        const variant =
          product.variants?.find(
            v =>
              v.label?.toLowerCase() ===
              item.itemDetails.selectedSize?.toLowerCase()
          ) || product.variants?.[0];

        if (variant?.dimensions) {
          lengthCm = Number(variant.dimensions.length) || lengthCm;
          breadthCm = Number(variant.dimensions.breadth) || breadthCm;
          heightCm = Number(variant.dimensions.height) || heightCm;
        }

        if (variant?.weight) {
          weightGramsPerUnit = Number(variant.weight) || weightGramsPerUnit;
        }
      }

      // ---------- PLANT ----------
      if (item.type === "plant") {
        const plant = await plantModel.findById(item.comboDetails.plant);
        if (!plant) continue;

        const sizeEntry =
          plant.availableSizes?.find(
            s =>
              s.size?.toLowerCase() ===
              item.comboDetails.selectedSize?.toLowerCase()
          ) || plant.availableSizes?.[0];

        if (sizeEntry?.shippingInfo) {
          lengthCm = Number(sizeEntry.shippingInfo.length) || lengthCm;
          breadthCm = Number(sizeEntry.shippingInfo.breadth) || breadthCm;
          heightCm = Number(sizeEntry.shippingInfo.height) || heightCm;
          weightGramsPerUnit =
            Number(sizeEntry.shippingInfo.weight) || weightGramsPerUnit;
        }
      }
    } catch (err) {
      // ❗ Never break shipment calculation
      console.error("Shipment metric calc error:", err);
    }

    // ---- Packing logic ----
    maxLengthCm = Math.max(maxLengthCm, lengthCm);
    maxHeightCm = Math.max(maxHeightCm, heightCm);
    totalBreadthCm += breadthCm * item.quantity;

    totalWeightGrams += weightGramsPerUnit * item.quantity;
  }

  return {
    shipment_length: Math.max(MIN_DIM_CM, Math.ceil(maxLengthCm)),
    shipment_breadth: Math.max(MIN_DIM_CM, Math.ceil(totalBreadthCm)),
    shipment_height: Math.max(MIN_DIM_CM, Math.ceil(maxHeightCm)),
    weight: Math.max(MIN_WEIGHT_G, Math.ceil(totalWeightGrams)),
  };
};
