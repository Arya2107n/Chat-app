require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const mongoose = require("mongoose");
const { Server } = require("socket.io");
const Message = require("./models/Message");

const CLIENT = process.env.CLIENT_URL || "http://localhost:5173";
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: CLIENT } });

app.use(cors({ origin: CLIENT }));
app.use(express.json());
app.use("/uploads", express.static("uploads"));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/messenger", require("./routes/messenger"));

// ---------- Socket.io ----------
let online = []; // [{ userId, socketId }]
const socketOf = (userId) => online.find((u) => u.userId === userId)?.socketId;

io.on("connection", (socket) => {
  // user online aaya -> active users sabko bhejo
  socket.on("addUser", (userId) => {
    online = online.filter((u) => u.userId !== userId);
    online.push({ userId, socketId: socket.id });
    io.emit("activeUsers", online.map((u) => u.userId));
  });

  // real-time message receiver ko bhejo
  socket.on("sendMessage", (msg) => {
    const sid = socketOf(msg.receiverId);
    if (sid) io.to(sid).emit("getMessage", msg);
  });

  // receiver ko message mil gaya -> "delivered"
  socket.on("delivered", async ({ messageId, senderId }) => {
    const m = await Message.findOneAndUpdate({ _id: messageId, status: "sent" }, { status: "delivered" });
    const sid = socketOf(senderId);
    if (m && sid) io.to(sid).emit("statusUpdate", { messageId, status: "delivered" });
  });

  // receiver ne chat khol li -> "seen"
  socket.on("seen", async ({ senderId, receiverId }) => {
    await Message.updateMany({ senderId, receiverId, status: { $ne: "seen" } }, { status: "seen" });
    const sid = socketOf(senderId);
    if (sid) io.to(sid).emit("seenAll", { by: receiverId });
  });

  socket.on("disconnect", () => {
    online = online.filter((u) => u.socketId !== socket.id);
    io.emit("activeUsers", online.map((u) => u.userId));
  });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => server.listen(process.env.PORT || 5000, () => console.log("Server chal raha hai on port", process.env.PORT || 5000)))
  .catch((e) => console.error("MongoDB error:", e.message));
