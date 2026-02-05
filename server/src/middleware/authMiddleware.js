const jwt = require("jsonwebtoken");

const protect = (req, res, next) => {
  let token;

  // ✅ Bearer + space check
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer ")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  // ❌ token missing
  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    // ✅ SAME secret everywhere (from .env)
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    console.error("JWT VERIFY ERROR 👉", error.message);
    return res.status(401).json({ message: "Invalid token" });
  }
};

module.exports = protect;