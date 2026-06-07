import NotifyRequest from "../../models/notification/notify.model.js";

export const requestStockAlert = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { productId, variantLabel, color } = req.body;

    const already = await NotifyRequest.findOne({
      user: userId,
      product: productId,
      variantLabel,
      color,
      notified: false,
    });

    if (already) {
      return res.status(200).json({
        success: true,
        message: "You will be notified when this product is in stock.",
      });
    }

    await NotifyRequest.create({
      user: userId,
      product: productId,
      variantLabel: variantLabel || null,
      color: color || null,
    });

    return res.status(200).json({
      success: true,
      message: "Notification request saved.",
    });
  } catch (error) {
    next(error);
  }
};
