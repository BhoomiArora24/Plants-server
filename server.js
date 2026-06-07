import http from "http";
import { Server } from "socket.io";
import connectDB from "./config/db/db.js";
import connectCloudinary from "./config/cloudinary/cloudinary.js";
import "dotenv/config";
import app from "./index.js";

// Declare exports FIRST (must be top-level)
export let io = null;
export let onlineUsers = {};
let server = null;

// Only run this when NOT in test mode
if (process.env.NODE_ENV !== "test") {
  server = http.createServer(app);

  io = new Server(server, {
    cors: { origin: "*" }
  });

  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.on("register", (userId) => {
      onlineUsers[userId] = socket.id;
    });

    socket.on("disconnect", () => {
      for (const id in onlineUsers) {
        if (onlineUsers[id] === socket.id) delete onlineUsers[id];
      }
    });
  });
  
  // DB + Cloudinary
  connectDB();
  connectCloudinary();

  const PORT = process.env.PORT || 4000;
  server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

export default server;
