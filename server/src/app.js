const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const protect = require("./middleware/authMiddleware");
const User = require("./models/User");

const app = express();

app.use(cors());
app.use(express.json());

// ================================
// 🟢 JOB ROUTES
// ================================
const jobRoutes = require("./routes/jobRoutes");
app.use("/jobs", jobRoutes);

app.use("/api/recruiter", require("./routes/recruiter"));
// ================================
// 🟢 REGISTER (ADD THIS)
// POST /register
// ================================
app.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email & password required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      email,
      password: hashedPassword,
    });

    res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    console.error("REGISTER ERROR 👉", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ================================
// 🔐 FIXED LOGIN
// POST /login
// ================================
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email & password required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { email: user.email, id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" },
    );

    res.json({
      message: "Login successful",
      token,
    });
  } catch (error) {
    console.error("LOGIN ERROR 👉", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ================================
// 🔒 DASHBOARD (PROTECTED)
// ================================
app.get("/dashboard", protect, (req, res) => {
  res.json({
    message: "Welcome to Dashboard",
    user: req.user,
  });
});

// ================================
// ROOT
// ================================
app.get("/", (req, res) => {
  res.send("Server running");
});

module.exports = app;
