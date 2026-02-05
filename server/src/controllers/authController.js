export const register = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    console.log("REGISTER ROLE RECEIVED 👉", role); // 🔴 MUST CHECK

    if (!["student", "recruiter"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const user = await User.create({
      email,
      password,
      role, // 🔥 NOT DEFAULT, NOT HARD CODED
    });

    res.status(201).json({
      message: "Registered successfully",
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};