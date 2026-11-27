import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Course from "@/models/Course";
import CourseApplication from "@/models/CourseApplication";
import { requireCourseAdmin } from "@/lib/courseAdmin";

const STATUSES = ["Pending", "Reviewed", "Shortlisted", "Rejected"];

function toApplication(doc, titles) {
  const status = STATUSES.includes(doc.status) ? doc.status : "Pending";
  return {
    id: String(doc._id),
    courseId: doc.courseId,
    courseTitle: titles[doc.courseId] || doc.courseId,
    fullName: doc.fullName,
    email: doc.email,
    phone: doc.phone,
    education: doc.education,
    experience: doc.experience,
    city: doc.city || "",
    age: Number.isInteger(doc.age) ? doc.age : null,
    coverLetter: doc.coverLetter,
    cvUrl: doc.cvUrl,
    status,
    createdAt: doc.createdAt,
  };
}

export async function GET() {
  try {
    const admin = await requireCourseAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    await dbConnect();
    const applications = await CourseApplication.find({})
      .sort({ createdAt: -1 })
      .lean();

    const slugs = [...new Set(applications.map((item) => item.courseId))];
    const courses = slugs.length
      ? await Course.find({ slug: { $in: slugs } })
          .select("slug title")
          .lean()
      : [];
    const titles = Object.fromEntries(
      courses.map((course) => [course.slug, course.title])
    );

    return NextResponse.json(
      {
        applications: applications.map((item) => toApplication(item, titles)),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get course applications error:", error);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}
