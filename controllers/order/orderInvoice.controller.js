import path from "path";
import pdf from "html-pdf";
import dotenv from "dotenv";
import OrderInvoice from "../../models/order/orderInvoice.model.js";
import { NotFoundError } from "../../utils/customError.js";

export const downloadOrderInvoice = async (req, res, next) => {
  try {
    const { orderId } = req.params;

    // Fetch invoice
    const invoice = await OrderInvoice.findOne({ order: orderId })
      .populate("user", "name email")
      .populate("order", "_id createdAt");

    if (!invoice) throw new NotFoundError("Invoice not found for this order");

    const gstNumber = process.env.GST_NUMBER || "N/A";

    const html = `
      <html>
        <head>
          <style>
            body {
              font-family: Arial, sans-serif;
              margin: 40px;
              color: #333;
            }
            .header {
              text-align: center;
              border-bottom: 2px solid #000;
              padding-bottom: 10px;
              margin-bottom: 25px;
            }
            .section { margin-bottom: 20px; }
            .details p { margin: 3px 0; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th, td {
              border: 1px solid #ddd;
              padding: 8px;
              font-size: 14px;
            }
            th { background: #f2f2f2; }
            .total { text-align: right; font-size: 16px; font-weight: bold; }
            .footer {
              text-align: center;
              margin-top: 40px;
              font-size: 13px;
              color: #555;
              border-top: 1px solid #ccc;
              padding-top: 10px;
            }
          </style>
        </head>

        <body>

          <div class="header">
            <h1>Order Invoice</h1>
            <p>Invoice No: <strong>${invoice.invoiceNumber}</strong></p>
            <p>Date: ${new Date(invoice.invoiceDate).toLocaleDateString()}</p>
            <p>GST No: ${gstNumber}</p>
          </div>

          <!-- Billing Details -->
          <div class="section">
            <h3>Billing Details</h3>
            <div class="details">
              <p><strong>${invoice.billingDetails.name}</strong></p>
              <p>${invoice.billingDetails.address}</p>
              <p>${invoice.billingDetails.city}, ${invoice.billingDetails.state} - ${invoice.billingDetails.postalCode}</p>
              <p>${invoice.billingDetails.country}</p>
              <p>Email: ${invoice.billingDetails.email}</p>
            </div>
          </div>

          <!-- Shipping Details -->
          <div class="section">
            <h3>Shipping Details</h3>
            <div class="details">
              <p><strong>${invoice.shippingDetails.name}</strong></p>
              <p>${invoice.shippingDetails.address}</p>
              <p>${invoice.shippingDetails.city}, ${invoice.shippingDetails.state} - ${invoice.shippingDetails.postalCode}</p>
              <p>${invoice.shippingDetails.country}</p>
              <p>${invoice.shippingDetails.phone}</p>
              <p>${invoice.shippingDetails.alternateNumber}</p>
            </div>
          </div>

          <!-- Payment Information -->
          <div class="section">
            <h3>Payment Information</h3>
            <div class="details">
              <p>Method: <strong>${invoice.paymentInfo.method}</strong></p>
              <p>Status: ${invoice.paymentInfo.status}</p>
            </div>
          </div>

          <!-- Shipment -->
          <div class="section">
            <h3>Shipment</h3>
            <div class="details">
              <p>Provider: ${invoice.shipment.provider}</p>
              <p>Status: ${invoice.shipment.status}</p>
            </div>
          </div>

          <!-- Order Items -->
          <div class="section">
            <h3>Order Items</h3>
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Type</th>
                  <th>Size</th>
                  <th>Color</th>
                  <th>Qty</th>
                  <th>Price (₹)</th>
                  <th>Subtotal (₹)</th>
                </tr>
              </thead>
              <tbody>
                ${invoice.items
                  .map(
                    (item) => `
                      <tr>
                        <td>${item.name}</td>
                        <td>${item.type}</td>
                        <td>${item.selectedSize || "-"}</td>
                        <td>${item.selectedColor || "-"}</td>
                        <td>${item.quantity}</td>
                        <td>${item.price}</td>
                        <td>${item.subtotal}</td>
                      </tr>
                    `
                  )
                  .join("")}
              </tbody>
            </table>
          </div>

          <!-- Pricing Summary -->
          <div class="section total">
            <p>Subtotal: ₹${invoice.pricing.subTotal}</p>
            <p>Discount: ₹${invoice.pricing.discount}</p>
            <p>Tax: ₹${invoice.pricing.tax}</p>
            <p>Shipping Fee: ₹${invoice.pricing.shippingFee}</p>
            <p>Total: ₹${invoice.pricing.total}</p>
          </div>

          <div class="footer">
            <p>Thank you for shopping with us!</p>
            <p>This is a system-generated invoice and does not require a signature.</p>
          </div>
        </body>
      </html>
    `;

    const pdfPath = path.join(
      "uploads",
      `invoice-${invoice.invoiceNumber}.pdf`
    );

    // Create PDF
    pdf.create(html, { format: "A4" }).toFile(pdfPath, (err, result) => {
      if (err) return next(err);

      res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": "inline",
      });

      res.sendFile(path.resolve(result.filename));
    });
  } catch (error) {
    next(error);
  }
};
