import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Course from "@/models/Course";
import {
  readCourse,
  refreshCoursePages,
  requireCourseAdmin,
  toPlainCourse,
} from "@/lib/courseAdmin";

export async function GET() {
  try {
    const admin = await requireCourseAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    await dbConnect();
    const courses = await Course.find({}).sort({ updatedAt: -1 }).lean();
    return NextResponse.json(
      { courses: courses.map(toPlainCourse) },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get courses error:", error);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const admin = await requireCourseAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const parsed = readCourse(await request.json());
    if (parsed.error) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    await dbConnect();
    const taken = await Course.findOne({ slug: parsed.value.slug });
    if (taken) {
      return NextResponse.json(
        { error: "A course with this title already exists." },
        { status: 409 }
      );
    }

    const course = await Course.create({
      ...parsed.value,
      publishedAt: parsed.value.published ? new Date() : null,
    });

    refreshCoursePages();
    return NextResponse.json({ course: toPlainCourse(course) }, { status: 201 });
  } catch (error) {
    console.error("Create course error:", error);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}
