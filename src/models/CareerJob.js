import mongoose from "mongoose";

const CareerJobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    location: { type: String, required: true, trim: true },
    type: { type: String, required: true, trim: true },
    summary: { type: String, required: true, trim: true },
    about: { type: String, default: "", trim: true },
    responsibilities: { type: [String], default: [] },
    requirements: { type: [String], default: [] },
    published: { type: Boolean, default: false },
    publishedAt: { type: Date, default: null },
    postedAt: { type: Date, default: null },
    expiresAt: { type: Date, default: null },
  },
  { timestamps: true }
);

CareerJobSchema.index({ published: 1, createdAt: -1 });

if (mongoose.models.CareerJob) {
  mongoose.deleteModel("CareerJob");
}

export default mongoose.model("CareerJob", CareerJobSchema);
