import { sendBroadcastMarketing } from "../../services/sendBroadcastMarketing.js";
import { BadRequestError } from "../../utils/customError.js";

export const sendMarketingBroadcastController = async (req, res, next) => {
  try {
    const { title, message, htmlContent } = req.body;

    // Basic validation
    if (!title || !message) {
      throw new BadRequestError("Title and message are required for marketing broadcast");
    }

    // Call the marketing broadcast service
    const result = await sendBroadcastMarketing({
      title,
      message,
      htmlContent: htmlContent || `<p>${message}</p>` // fallback HTML
    });

    return res.status(200).json({
      success: true,
      message: "Marketing broadcast sent successfully",
      ...result,
    });

  } catch (err) {
    next(err);
  }
};
