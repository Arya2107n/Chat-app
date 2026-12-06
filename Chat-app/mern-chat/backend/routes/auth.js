const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const sign = (u) => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: "Saari fields bharo" });
    if (password.length < 6) return res.status(400).json({ error: "Password kam se kam 6 characters ka ho" });
    if (await User.findOne({ email: email.toLowerCase() })) return res.status(400).json({ error: "Ye email already registered hai" });
    await User.create({ name, email, password: await bcrypt.hash(password, 10) });
    res.status(201).json({ message: "Register ho gaya! Ab login karo" });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || "").toLowerCase() });
    if (!user || !(await bcrypt.compare(password || "", user.password)))
      return res.status(400).json({ error: "Email ya password galat hai" });
    res.json({ user: { _id: user._id, name: user.name, email: user.email, token: sign(user) } });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
