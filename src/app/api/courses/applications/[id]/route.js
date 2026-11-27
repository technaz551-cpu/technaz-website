import mongoose from "mongoose";
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Course from "@/models/Course";
import CourseApplication from "@/models/CourseApplication";
import { requireCourseAdmin } from "@/lib/courseAdmin";

const STATUSES = ["Pending", "Reviewed", "Shortlisted", "Rejected"];

export async function PATCH(request, { params }) {
  try {
    const admin = await requireCourseAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 });
    }

    const body = await request.json();
    if (!STATUSES.includes(body.status)) {
      return NextResponse.json(
        { error: "Choose a valid status." },
        { status: 400 }
      );
    }

    await dbConnect();
    const application = await CourseApplication.findByIdAndUpdate(
      id,
      { status: body.status },
      { new: true }
    ).lean();

    if (!application) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 });
    }

    const course = await Course.findOne({ slug: application.courseId })
      .select("title")
      .lean();

    return NextResponse.json(
      {
        application: {
          id: String(application._id),
          courseId: application.courseId,
          courseTitle: course?.title || application.courseId,
          fullName: application.fullName,
          email: application.email,
          phone: application.phone,
          education: application.education,
          experience: application.experience,
          city: application.city || "",
          age: Number.isInteger(application.age) ? application.age : null,
          coverLetter: application.coverLetter,
          cvUrl: application.cvUrl,
          status: application.status,
          createdAt: application.createdAt,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update course application error:", error);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request, { params }) {
  try {
    const admin = await requireCourseAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Application not found." },
        { status: 404 }
      );
    }

    await dbConnect();
    const application = await CourseApplication.findByIdAndDelete(id).lean();
    if (!application) {
      return NextResponse.json(
        { error: "Application not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Delete course application error:", error);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}
