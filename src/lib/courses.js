import dbConnect from "@/lib/dbConnect";
import Course from "@/models/Course";

function toPublicCourse(doc) {
  if (!doc) return null;
  return {
    slug: doc.slug,
    title: doc.title,
    imageUrl: doc.imageUrl || "",
    shortDescription: doc.shortDescription || "",
    description: doc.description || "",
    duration: doc.duration || "",
    fee: doc.fee,
    currency: doc.currency === "PKR" ? "PKR" : "AUD",
    level: doc.level || "",
    startDate: doc.startDate || null,
    endDate: doc.endDate || null,
  };
}

export async function getPublishedCourses() {
  await dbConnect();
  const courses = await Course.find({ published: true })
    .sort({ publishedAt: -1, createdAt: -1 })
    .lean();
  return courses.map(toPublicCourse);
}

export async function getPublishedCourseBySlug(slug) {
  if (!slug) return null;
  await dbConnect();
  const course = await Course.findOne({ slug, published: true }).lean();
  return toPublicCourse(course);
}
