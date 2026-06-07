import express from 'express'
import { authRouter } from './auth/auth.router.js'
import userRouter from './user/user.router.js';
import addressRouter from './user/address.router.js';
import vendorRouter from './admin/vender.router.js';
import roleRouter from './admin/role.router.js';
import authUser from '../middleware/auth.js';
import wishlistRouter from './wishlist/wishlist.router.js';
import authAdmin from '../middleware/authAdmin.js';
import contactRouter from './contact/contact.router.js';
import categoryRouter from './products/category.router.js';
import subCategoryRouter from './products/subCategory.router.js';
import colorCategoryRouter from './products/colorCategory.router.js';
import employeRouter from './employe/auth.router.js';
import itemRouter from './products/item.router.js';
import plantRouter from './products/plant.router.js';
import invoiceRouter from './admin/invoice.router.js';
import ratingRouter from './rating/rating.router.js';
import userDataRouter from './admin/userData.router.js';
import heroImgRouter from './frontend/heroImg.router.js';
import reviewRouter from './rating/review.router.js';
import cartRouter from './order/cart.router.js';
import qrDetailsRouter from './qr/qrDetails.router.js';
import aboutRouter from './frontend/about.router.js';
import blogRouter from './blog/blog.router.js';
import orderRouter from './order/order.router.js';
import videoSectionRouter from './frontend/vedioSection.router.js';
import orderInvoiceRouter from './order/orderInvoice.router.js';
import chatBotRouter from './chatbot/chatbot.router.js';
import adminRouter from './admin/admin.router.js';
import notificationRouter from './notification/notification.router.js';
import MarketingRouter from './notification/markating.router.js';
import filterRouter from './FilterProduct/filterProduct.router.js';
import offerBannerRouter from './frontend/offerBanner.router.js';
import notifyRouter from './notification/notify.router.js';
import employeDataRouter from './employe/employe.router.js';
import requestRouter from './support/request.router.js';
import headerDataRouter from './Analytics/headerData.router.js';

const router = express.Router();

//auth router
router.use("/auth", authRouter);

//user router
router.use("/user",authUser, userRouter);
router.use("/user/address",authUser, addressRouter);
router.use("/user/wishlist", authUser, wishlistRouter);

//rating router
router.use("/rating", ratingRouter);

//blog
router.use("/blog", blogRouter);

// product router
router.use("/product", categoryRouter);
router.use("/product/sub-category", subCategoryRouter);
router.use("/product/color-category", authAdmin, colorCategoryRouter);

//item
router.use("/item", itemRouter);

//admin router
router.use("/admin/user-data", userDataRouter);
router.use("/admin-vendor", authAdmin, vendorRouter);
router.use("/admin", roleRouter);
router.use("/contact", contactRouter);
router.use("/invoice", authAdmin, invoiceRouter);
router.use("/plant-detail", qrDetailsRouter);
router.use('/admin-dashboard',adminRouter)

//frontend
router.use('/frontend',heroImgRouter)
router.use('/review',reviewRouter)
router.use('/about',aboutRouter)
router.use('/video-section',videoSectionRouter)
router.use('/offer-banner',offerBannerRouter)

//plant router for admin
router.use("/admin/plant", plantRouter);

// employe
router.use("/auth/employe", employeRouter);

//cart
router.use("/cart", cartRouter);

//order
router.use('/order',orderRouter)
router.use('/order-invoice',orderInvoiceRouter)

// Chat BOT
router.use("/chat", chatBotRouter);


//notification
router.use('/notifcation',notificationRouter);
router.use('/marketing',MarketingRouter);
router.use('/notify',notifyRouter)

//filter
router.use('/filter',filterRouter);

//employe
router.use('/employe',employeDataRouter);

//request 
router.use('/request',requestRouter);

//analytics
router.use('/analytics',headerDataRouter)

export default router;
