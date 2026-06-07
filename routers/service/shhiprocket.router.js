// routes/shiprocket.webhook.js
import express from "express";
import Order from "../../models/order/order.model.js";

const ShipRocketRouter = express.Router();

ShipRocketRouter.post("/shiprocket/webhook", async (req, res, next) => {
  try {
    const { awb, current_status } = req.body;
    await Order.findOneAndUpdate(
      { trackingId: awb },
      { shipmentStatus: current_status }
    );
    res.sendStatus(200);
  } catch (err) {
    console.error("Webhook error:", err);
    res.sendStatus(500);
  }
});

export default ShipRocketRouter;
