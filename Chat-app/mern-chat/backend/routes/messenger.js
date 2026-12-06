const router = require("express").Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const auth = require("../middleware/auth");
const User = require("../models/User");
const Message = require("../models/Message");

fs.mkdirSync("uploads", { recursive: true });
const upload = multer({
  storage: multer.diskStorage({
    destination: "uploads",
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, file.mimetype.startsWith("image/")),
});

router.use(auth);

// friends = baaki saare users + last message + unread count
router.get("/friends", async (req, res) => {
  const me = req.userId;
  const users = await User.find({ _id: { $ne: me } }).select("name email").lean();
  const friends = await Promise.all(
    users.map(async (u) => {
      const id = String(u._id);
      const lastMessage = await Message.findOne({
        $or: [{ senderId: me, receiverId: id }, { senderId: id, receiverId: me }],
      }).sort({ createdAt: -1 });
      const unread = await Message.countDocuments({ senderId: id, receiverId: me, status: { $ne: "seen" } });
      return { ...u, lastMessage, unread };
    })
  );
  friends.sort((a, b) => new Date(b.lastMessage?.createdAt || 0) - new Date(a.lastMessage?.createdAt || 0));
  res.json(friends);
});

router.get("/messages/:friendId", async (req, res) => {
  const me = req.userId, f = req.params.friendId;
  res.json(
    await Message.find({ $or: [{ senderId: me, receiverId: f }, { senderId: f, receiverId: me }] }).sort({ createdAt: 1 })
  );
});

router.post("/messages", upload.single("image"), async (req, res) => {
  const { receiverId, text = "" } = req.body;
  if (!receiverId || (!text.trim() && !req.file)) return res.status(400).json({ error: "Message khaali hai" });
  const msg = await Message.create({
    senderId: req.userId,
    receiverId,
    text: text.trim(),
    image: req.file ? "/uploads/" + req.file.filename : "",
  });
  res.status(201).json(msg);
});

module.exports = router;
