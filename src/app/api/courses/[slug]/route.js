import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Course from "@/models/Course";
import {
  readCourse,
  refreshCoursePages,
  requireCourseAdmin,
  toPlainCourse,
} from "@/lib/courseAdmin";

export async function GET(_request, { params }) {
  try {
    const admin = await requireCourseAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { slug } = await params;
    await dbConnect();
    const course = await Course.findOne({ slug }).lean();
    if (!course) {
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    }

    return NextResponse.json({ course: toPlainCourse(course) }, { status: 200 });
  } catch (error) {
    console.error("Get course error:", error);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    const admin = await requireCourseAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { slug } = await params;
    const parsed = readCourse(await request.json());
    if (parsed.error) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    await dbConnect();
    const course = await Course.findOne({ slug });
    if (!course) {
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    }

    if (parsed.value.slug !== slug) {
      const taken = await Course.findOne({ slug: parsed.value.slug });
      if (taken) {
        return NextResponse.json(
          { error: "A course with this title already exists." },
          { status: 409 }
        );
      }
    }

    const wasPublished = course.published;
    Object.assign(course, parsed.value);
    if (parsed.value.published && !wasPublished) {
      course.publishedAt = new Date();
    }
    if (!parsed.value.published) {
      course.publishedAt = null;
    }

    await course.save();
    refreshCoursePages();
    return NextResponse.json({ course: toPlainCourse(course) }, { status: 200 });
  } catch (error) {
    console.error("Update course error:", error);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}

export async function PATCH(request, { params }) {
  try {
    const admin = await requireCourseAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { slug } = await params;
    const body = await request.json();
    if (typeof body.published !== "boolean") {
      return NextResponse.json(
        { error: "Published status is required." },
        { status: 400 }
      );
    }

    await dbConnect();
    const course = await Course.findOne({ slug });
    if (!course) {
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    }

    course.published = body.published;
    course.publishedAt = body.published
      ? course.publishedAt || new Date()
      : null;
    await course.save();
    refreshCoursePages();

    return NextResponse.json({ course: toPlainCourse(course) }, { status: 200 });
  } catch (error) {
    console.error("Publish course error:", error);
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

    const { slug } = await params;
    await dbConnect();
    const course = await Course.findOneAndDelete({ slug });
    if (!course) {
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    }

    refreshCoursePages();
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Delete course error:", error);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}
