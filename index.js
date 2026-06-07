// index.js
import express from "express";
import configureExpress from "./config/express/expressConfig.js";
import indexRouter from "./routers/index.router.js";
import { errorHandler } from "./middleware/errorhandler.middleware.js";

const app = express();

// middlewares
configureExpress(app);

// routes
app.use("/api", indexRouter);
app.get("/", (req, res) => res.send("API is working"));
app.use(errorHandler);

export default app;
