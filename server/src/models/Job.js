const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    title: String,
    company: String,
    location: String,
    description: String,

    createdBy: String, // recruiter email (JWT se)

    // 🟢 STEP 4: Applicants (already needed)
    applications: [
      {
        user: String, // applicant email
        appliedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    // 🟣 STEP 5: Job Status (Open / Closed)
    status: {
      type: String,
      enum: ["open", "closed"],
      default: "open",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Job", jobSchema);
