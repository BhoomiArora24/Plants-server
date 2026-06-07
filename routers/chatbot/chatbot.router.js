import express from "express";
import { chatWithAI } from "../../controllers/chatbot/chatbot.controller.js";

const chatBotRouter = express();

chatBotRouter.post("/", chatWithAI);

export default chatBotRouter;
