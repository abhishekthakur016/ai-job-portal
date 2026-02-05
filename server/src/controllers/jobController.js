export const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    // 🔐 recruiter ownership check (EMAIL BASED)
    if (job.createdBy !== req.user.email) {
      return res.status(403).json({ message: "Not authorized to delete this job" });
    }

    await job.deleteOne();

    res.json({ message: "Job deleted successfully" });
  } catch (error) {
    console.error("DELETE JOB ERROR 👉", error);
    res.status(500).json({ message: "Failed to delete job" });
  }
};