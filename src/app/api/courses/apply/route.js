import { NextResponse } from "next/server";
import cloudinary from "@/lib/cloudinary";
import dbConnect from "@/lib/dbConnect";
import CourseApplication from "@/models/CourseApplication";
import { getPublishedCourseBySlug } from "@/lib/courses";

const MAX_CV_BYTES = 5 * 1024 * 1024;

const LIMITS = {
  course: 80,
  fullName: 120,
  email: 160,
  phone: 40,
  education: 300,
  experience: 4000,
  coverLetter: 5000,
};

function readText(formData, key) {
  return String(formData.get(key) || "").trim();
}

function isPdf(file, bytes) {
  const name = String(file.name || "").toLowerCase();
  const type = String(file.type || "").toLowerCase();
  const header = bytes.subarray(0, 5).toString("utf8");
  const typeOk =
    type === "application/pdf" ||
    type === "application/x-pdf" ||
    type === "application/octet-stream" ||
    type === "";
  return name.endsWith(".pdf") && typeOk && header.startsWith("%PDF");
}

function validateApplication({ course, fullName, email, phone, education, experience, coverLetter }) {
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
  if (!coverLetter) return "Cover letter is required.";
  if (coverLetter.length > LIMITS.coverLetter) return "Cover letter is too long.";
  return "";
}

function uploadCv(buffer) {
  const publicId = `course-cv-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "technaz-website/course-applications",
        resource_type: "raw",
        format: "pdf",
        public_id: publicId,
      },
      (error, uploaded) => {
        if (error || !uploaded?.secure_url) {
          reject(error || new Error("CV upload did not return a URL."));
          return;
        }
        resolve(uploaded.secure_url);
      }
    );
    stream.end(buffer);
  });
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
    const coverLetter = readText(formData, "coverLetter");
    const cv = formData.get("cv");

    const validationError = validateApplication({
      course,
      fullName,
      email,
      phone,
      education,
      experience,
      coverLetter,
    });

    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    if (!cv || typeof cv === "string" || typeof cv.arrayBuffer !== "function") {
      return NextResponse.json(
        { error: "Upload your CV as a PDF." },
        { status: 400 }
      );
    }

    if (!cv.size || cv.size > MAX_CV_BYTES) {
      return NextResponse.json(
        { error: "CV must be a PDF of 5 MB or smaller." },
        { status: 400 }
      );
    }

    const cvBuffer = Buffer.from(await cv.arrayBuffer());
    if (!isPdf(cv, cvBuffer)) {
      return NextResponse.json(
        { error: "CV must be a PDF file." },
        { status: 400 }
      );
    }

    let cvUrl;
    try {
      cvUrl = await uploadCv(cvBuffer);
    } catch (uploadError) {
      console.error("Course CV upload failed:", uploadError);
      return NextResponse.json(
        { error: "Could not store the CV. Please try again." },
        { status: 500 }
      );
    }

    await dbConnect();
    await CourseApplication.create({
      courseId: course.slug,
      fullName,
      email,
      phone,
      education,
      experience,
      coverLetter,
      cvUrl,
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
