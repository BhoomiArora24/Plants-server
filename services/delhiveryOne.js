import axios from "axios";
import qs from "qs";
import {
  BadRequestError,
  InternalServerError,
  NotFoundError,
} from "../utils/customError.js";

const delivery1Key = process.env.DELIVERY1_LIVE_APP_KEY;
const delivery1BaseUrl = "https://track.delhivery.com";

const DELHIVERY_BASE_URL = "https://track.delhivery.com";
const DELHIVERY_TOKEN = process.env.DELIVERY1_LIVE_APP_KEY;

export const createDelhiveryOrder = async (order, shipment) => {
  try {
    const cleanPhone = String(order.shippingAddress.phoneNumber)
      .replace(/\D/g, "")
      .slice(-10);

    const cleanPincode = String(order.shippingAddress.postalCode)
      .replace(/\D/g, "")
      .slice(0, 6);

    const quantity = order.orderItems.reduce((sum, i) => sum + i.quantity, 0);

    const productsDesc = order.orderItems
      .map((i) => `${i.type} x${i.quantity}`)
      .join(", ");

    const delhiveryPaymentMode =
      order.paymentMethod === "COD" ? "COD" : "Prepaid";

    const shipmentData = {
      shipments: [
        {
          name: order.shippingAddress.fullName,
          add: order.shippingAddress.street,
          pin: cleanPincode,
          city: order.shippingAddress.city,
          state: order.shippingAddress.state,
          country: "India",

          phone: cleanPhone,

          order: order._id.toString(),

          payment_mode: delhiveryPaymentMode,
          cod_amount:
            order.paymentMethod === "COD" ? String(order.totalPrice) : "0",

          return_pin: cleanPincode,
          return_city: order.shippingAddress.city,
          return_phone: cleanPhone,
          return_add: order.shippingAddress.street,
          return_state: order.shippingAddress.state,
          return_country: "India",

          products_desc: productsDesc,

          total_amount: String(order.totalPrice),
          quantity: String(quantity),

          shipment_width: String(shipment.shipment_breadth),
          shipment_height: String(shipment.shipment_height),
          shipment_length: String(shipment.shipment_length),
          weight: String(shipment.weight),

          shipping_mode: "Surface",
        },
      ],

      pickup_location: {
        name: "IruiBazzar",
      },
    };

    const payload = `format=json&data=${encodeURIComponent(
      JSON.stringify(shipmentData)
    )}`;

    const response = await axios.post(
      `${DELHIVERY_BASE_URL}/api/cmu/create.json`,
      payload,
      {
        headers: {
          Authorization: `Token ${DELHIVERY_TOKEN}`,
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
        },
      }
    );

    const data = response.data;
    console.log("DELHIVERY RAW RESPONSE =>", data);

    if (!data?.success || !data.packages?.length) {
      return {
        success: false,
        provider: "Delhivery",
        shipmentStatus: "not_created",
        raw: data,
      };
    }

    const pkg = data.packages[0];

    return {
      success: true,
      provider: "Delhivery",
      waybill: pkg.waybill,
      trackingUrl: `https://www.delhivery.com/track/package/${pkg.waybill}`,
      refnum: pkg.refnum,
      sortCode: pkg.sort_code,
      shipmentStatus: "pickup_pending",
      raw: data,
    };
  } catch (error) {
    console.error(
      "Delhivery API error:",
      error?.response?.data || error.message
    );

    return {
      success: false,
      provider: "Delhivery",
      shipmentStatus: "not_created",
      error: error.message,
    };
  }
};

export const checkServicablityInAddress = async (pinCode, next) => {
  try {
    if (!pinCode) {
      throw new BadRequestError("Pincode is required");
    }

    const res = await axios.get(`${delivery1BaseUrl}/c/api/pin-codes/json/`, {
      params: { filter_codes: pinCode },
      headers: {
        Authorization: `Token ${delivery1Key}`,
      },
    });

    console.log("data", res.data);
    const data = res?.data;

    if (
      !data ||
      !Array.isArray(data.delivery_codes) ||
      data.delivery_codes.length === 0
    ) {
      throw new NotFoundError("Pincode is not serviceable");
    }

    const service = data.delivery_codes[0]?.postal_code;

    if (!service) {
      throw new NotFoundError("Serviceability data not found for pincode");
    }

    return {
      serviceable: true,
      details: { prePaid, cod, isODA },
    };
  } catch (error) {
    next(error);
  }
};

export const cancelDelhiveryShipment = async (waybill) => {
  if (!waybill) {
    throw new Error("Waybill is required to cancel shipment");
  }

  const payload = qs.stringify({
    waybill,
    cancellation: "true",
  });

  const response = await axios.post(
    `${DELHIVERY_BASE_URL}/api/p/edit`,
    payload,
    {
      headers: {
        Authorization: `Token ${DELHIVERY_TOKEN}`,
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
    }
  );

  return response.data;
};
