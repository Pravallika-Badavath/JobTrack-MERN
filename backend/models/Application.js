const mongoose = require("mongoose");

const STATUSES = ["Applied", "Interview Scheduled", "Selected", "Rejected"];

const applicationSchema = new mongoose.Schema(
  {
    company: { type: String, required: [true, "Company is required"], trim: true },
    role: { type: String, required: [true, "Role is required"], trim: true },
    location: { type: String, trim: true, default: "" },
    jobLink: { type: String, trim: true, default: "" },
    status: { type: String, enum: STATUSES, default: "Applied" },
    appliedDate: { type: Date, default: Date.now },
    interviewDate: { type: Date, default: null },
    notes: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Application", applicationSchema);
module.exports.STATUSES = STATUSES;
