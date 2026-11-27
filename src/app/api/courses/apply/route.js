import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import CourseApplication from "@/models/CourseApplication";
import { getPublishedCourseBySlug } from "@/lib/courses";

const LIMITS = {
  course: 80,
  fullName: 120,
  email: 160,
  phone: 40,
  education: 300,
  experience: 4000,
  city: 80,
  coverLetter: 5000,
};

function readText(formData, key) {
  return String(formData.get(key) || "").trim();
}

function readAge(value) {
  const text = String(value || "").trim();
  if (!/^\d+$/.test(text)) return null;
  const age = Number(text);
  if (!Number.isInteger(age) || age < 1 || age > 120) return null;
  return age;
}

function validateApplication({
  course,
  fullName,
  email,
  phone,
  education,
  experience,
  city,
  age,
  coverLetter,
}) {
  if (!course) return "Choose a valid course.";
  if (!fullName) return "Full name is required.";
  if (fullName.length > LIMITS.fullName) return "Full name is too long.";
  if (!email) return "Email is required.";
  if (email.length > LIMITS.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "Enter a valid email address.";
  }
  if (!phone) return "Phone is required.";
  if (phone.length > LIMITS.phone || !/^[\d+\-().\s]{6,40}$/.test(phone)) {
    return "Enter a valid phone number.";
  }
  if (!education) return "Education is required.";
  if (education.length > LIMITS.education) return "Education is too long.";
  if (!experience) return "Experience is required.";
  if (experience.length > LIMITS.experience) return "Experience is too long.";
  if (!city) return "City is required.";
  if (city.length > LIMITS.city) return "City is too long.";
  if (age == null) return "Enter a valid age.";
  if (!coverLetter) return "Cover letter is required.";
  if (coverLetter.length > LIMITS.coverLetter) return "Cover letter is too long.";
  return "";
}

export async function POST(request) {
  try {
    let formData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json(
        { error: "Invalid application submission." },
        { status: 400 }
      );
    }

    const courseId = readText(formData, "course").slice(0, LIMITS.course);
    const course = await getPublishedCourseBySlug(courseId);
    const fullName = readText(formData, "fullName");
    const email = readText(formData, "email");
    const phone = readText(formData, "phone");
    const education = readText(formData, "education");
    const experience = readText(formData, "experience");
    const city = readText(formData, "city");
    const age = readAge(formData.get("age"));
    const coverLetter = readText(formData, "coverLetter");

    const validationError = validateApplication({
      course,
      fullName,
      email,
      phone,
      education,
      experience,
      city,
      age,
      coverLetter,
    });

    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    await dbConnect();
    await CourseApplication.create({
      courseId: course.slug,
      fullName,
      email,
      phone,
      education,
      experience,
      city,
      age,
      coverLetter,
    });

    return NextResponse.json(
      { success: true, message: "Application submitted." },
      { status: 201 }
    );
  } catch (error) {
    console.error("Course application error:", error);
    if (error?.name === "ValidationError") {
      return NextResponse.json(
        { error: "Please check the application and try again." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
