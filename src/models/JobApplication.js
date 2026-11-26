import mongoose from "mongoose";

const JobApplicationSchema = new mongoose.Schema(
  {
    jobId: { type: String, required: true, trim: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    education: { type: String, required: true, trim: true },
    experience: { type: String, required: true, trim: true },
    coverLetter: { type: String, required: true, trim: true },
    cvUrl: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["Pending", "Reviewed", "Shortlisted", "Rejected"],
      default: "Pending",
    },
  },
  { timestamps: true }
);

JobApplicationSchema.index({ createdAt: -1 });
JobApplicationSchema.index({ jobId: 1, createdAt: -1 });

if (mongoose.models.JobApplication) {
  mongoose.deleteModel("JobApplication");
}

export default mongoose.model("JobApplication", JobApplicationSchema);
