import mongoose from "mongoose";

const CourseApplicationSchema = new mongoose.Schema(
  {
    courseId: { type: String, required: true, trim: true },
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

CourseApplicationSchema.index({ createdAt: -1 });
CourseApplicationSchema.index({ courseId: 1, createdAt: -1 });

if (mongoose.models.CourseApplication) {
  mongoose.deleteModel("CourseApplication");
}

export default mongoose.model("CourseApplication", CourseApplicationSchema);
