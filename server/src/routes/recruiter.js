const express = require("express");
const router = express.Router();

const { getJobApplicants } = require("../controllers/recruiterController");

const protect = require("../middleware/authMiddleware");
const isRecruiter = require("../middleware/isRecruiter");

router.get(
  "/jobs/:jobId/applicants",
  protect,
  isRecruiter,
  getJobApplicants
);

module.exports = router;