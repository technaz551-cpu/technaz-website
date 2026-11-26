import mongoose from "mongoose";

const CourseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    imageUrl: { type: String, default: "", trim: true },
    shortDescription: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    duration: { type: String, required: true, trim: true },
    fee: { type: Number, required: true, min: 0 },
    currency: {
      type: String,
      required: true,
      enum: ["PKR", "AUD"],
      default: "AUD",
    },
    level: { type: String, required: true, trim: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    published: { type: Boolean, default: false },
    publishedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

CourseSchema.index({ published: 1, createdAt: -1 });

if (mongoose.models.Course) {
  mongoose.deleteModel("Course");
}

export default mongoose.model("Course", CourseSchema);
