const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");

const Job = require("../models/Job");
const Application = require("../models/Application");
const protect = require("../middleware/authMiddleware");

// ================================
// 🟢 TEST ROUTE (ALWAYS FIRST)
// GET /jobs/test
// ================================
router.get("/test", (req, res) => {
  res.send("JOB ROUTES WORKING");
});

// ================================
// 🟢 GET MY JOBS (PROTECTED)
// GET /jobs/my-jobs
// ================================
router.get("/my-jobs", protect, async (req, res) => {
  try {
    const jobs = await Job.find({ createdBy: req.user.email });

    const jobsWithApplicantsCount = await Promise.all(
      jobs.map(async (job) => {
        const applicantsCount = await Application.countDocuments({
          job: job._id,
        });

        return {
          _id: job._id,
          title: job.title,
          company: job.company,
          location: job.location,
          description: job.description,
          createdBy: job.createdBy,
          applicantsCount,
          status: job.status,
          createdAt: job.createdAt,
          updatedAt: job.updatedAt,
        };
      })
    );

    res.json(jobsWithApplicantsCount);
  } catch (error) {
    console.error("GET MY JOBS ERROR 👉", error);
    res.status(500).json({ message: "Failed to fetch recruiter jobs" });
  }
});

// ================================
// 🟢 GET ALL JOBS (PUBLIC)
// GET /jobs
// ================================
router.get("/", async (req, res) => {
  try {
    const jobs = await Job.find();
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch jobs" });
  }
});

// ================================
// 🟢 GET SINGLE JOB BY ID (PUBLIC)
// GET /jobs/:id
// ================================
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid job id" });
    }

    const job = await Job.findById(id);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    res.json(job);
  } catch (error) {
    console.error("GET JOB BY ID ERROR 👉", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ================================
// 🟢 CREATE JOB (PROTECTED)
// POST /jobs
// ================================
router.post("/", protect, async (req, res) => {
  try {
    const { title, company, location, description } = req.body;

    const job = await Job.create({
      title,
      company,
      location,
      description,
      createdBy: req.user.email,
    });

    res.json(job);
  } catch (error) {
    res.status(500).json({ message: "Job creation failed" });
  }
});

// ================================
// 🔴 DELETE JOB (PROTECTED)
// DELETE /jobs/:id
// ================================
router.delete("/:id", protect, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid job id" });
    }

    const job = await Job.findById(id);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    if (job.createdBy !== req.user.email) {
      return res.status(403).json({ message: "Not authorized to delete this job" });
    }

    // 🔥 delete related applications also
    await Application.deleteMany({ job: id });

    await job.deleteOne();

    res.json({ message: "Job deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete job" });
  }
});

// ================================
// 🟡 UPDATE JOB (PROTECTED)
// PUT /jobs/:id
// ================================
router.put("/:id", protect, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, company, location, description } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid job id" });
    }

    const job = await Job.findById(id);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    if (job.createdBy !== req.user.email) {
      return res.status(403).json({ message: "Not authorized to edit this job" });
    }

    job.title = title || job.title;
    job.company = company || job.company;
    job.location = location || job.location;
    job.description = description || job.description;

    const updatedJob = await job.save();

    res.json(updatedJob);
  } catch (error) {
    res.status(500).json({ message: "Failed to update job" });
  }
});

// ================================
// 🟢 APPLY JOB (PROTECTED)
// POST /jobs/:id/apply
// ================================
// ================================
// 🟢 APPLY JOB (PROTECTED + ROLE CHECK)
// POST /jobs/:id/apply
// ================================
router.post("/:id/apply", protect, async (req, res) => {
  try {
    const { id } = req.params;

    // 🔒 ObjectId validation
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid job id" });
    }

    // 🔥 ROLE-BASED CHECK (IMPORTANT)
    if (req.user.role !== "candidate") {
      return res
        .status(403)
        .json({ message: "Recruiters cannot apply for jobs" });
    }

    const job = await Job.findById(id);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    // 🔁 prevent duplicate apply
    const alreadyApplied = await Application.findOne({
      job: id,
      email: req.user.email,
    });

    if (alreadyApplied) {
      return res
        .status(400)
        .json({ message: "Already applied for this job" });
    }

    // 🟢 create application
    await Application.create({
      job: id,
      email: req.user.email,
    });

    res.status(200).json({ message: "Applied successfully" });
  } catch (error) {
    console.error("APPLY JOB ERROR 👉", error);
    res.status(500).json({ message: "Failed to apply for job" });
  }
});

module.exports = router;