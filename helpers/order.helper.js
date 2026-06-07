export // HELPER: ENRICH ORDER ITEMS

const enrichOrderItems = async (order) => {
  if (!order?.orderItems?.length) return order;

  const enrichedItems = await Promise.all(
    order.orderItems.map(async (item) => {
      const productDetails = { ...item.productDetails };

      if (
        productDetails?.item &&
        mongoose.Types.ObjectId.isValid(productDetails.item)
      ) {
        productDetails.item = await itemModel
          .findById(productDetails.item)
          .lean();
      }

      if (
        productDetails?.plant &&
        mongoose.Types.ObjectId.isValid(productDetails.plant)
      ) {
        productDetails.plant = await plantModel
          .findById(productDetails.plant)
          .lean();
      }

      if (
        productDetails?.pot &&
        mongoose.Types.ObjectId.isValid(productDetails.pot)
      ) {
        productDetails.pot = await itemModel
          .findById(productDetails.pot)
          .lean();
      }

      return { ...item, productDetails };
    })
  );

  return { ...order, orderItems: enrichedItems };
};