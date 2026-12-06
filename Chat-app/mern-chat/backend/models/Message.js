const mongoose = require("mongoose");
module.exports = mongoose.model(
  "Message",
  new mongoose.Schema(
    {
      senderId: { type: String, required: true },
      receiverId: { type: String, required: true },
      text: { type: String, default: "" },
      image: { type: String, default: "" },
      status: { type: String, enum: ["sent", "delivered", "seen"], default: "sent" },
    },
    { timestamps: true }
  )
);
