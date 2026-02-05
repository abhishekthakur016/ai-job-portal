const Application = require("../models/Application");

const getJobApplicants = async (req, res) => {
  try {
    const { jobId } = req.params;

    const applications = await Application.find({
      job: jobId,
    }).sort({ appliedAt: -1 });

    res.json(applications);
  } catch (error) {
    console.error("APPLICANTS ERROR 👉", error);
    res.status(500).json({ message: "Failed to fetch applicants" });
  }
};

module.exports = { getJobApplicants };