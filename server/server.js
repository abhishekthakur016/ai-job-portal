    require("dotenv").config();          // 🔥 .env load

    const app = require("./src/app");
    const connectDB = require("./src/config/db"); // 🔥 DB connect

    const PORT = process.env.PORT || 5000;

    // 🔥 MongoDB connect FIRST
    connectDB();

    app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    });
