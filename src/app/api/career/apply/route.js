import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import cloudinary from "@/lib/cloudinary";
import dbConnect from "@/lib/dbConnect";
import JobApplication from "@/models/JobApplication";
import { getPublishedJobBySlug } from "@/lib/careers";
import { isJobExpired } from "@/lib/jobDates";

const MAX_CV_BYTES = 5 * 1024 * 1024;

const LIMITS = {
  job: 80,
  fullName: 120,
  email: 160,
  phone: 40,
  education: 300,
  experience: 4000,
  coverLetter: 5000,
};

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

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

function validateApplication({ job, fullName, email, phone, education, experience, coverLetter }) {
  if (!job) return "Choose a valid role.";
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
  const publicId = `cv-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "technaz-website/applications",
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

async function sendApplicationEmail(application) {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  const notifyTo = process.env.CONTACT_NOTIFY_EMAIL || user;

  if (!user || !pass) return;

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: `"Technaz Website" <${user}>`,
    to: notifyTo,
    replyTo: application.email,
    subject: `Job application: ${application.jobId} — ${application.fullName}`,
    html: `
      <h2>New job application</h2>
      <p><strong>Job ID:</strong> ${escapeHtml(application.jobId)}</p>
      <p><strong>Name:</strong> ${escapeHtml(application.fullName)}</p>
      <p><strong>Email:</strong> ${escapeHtml(application.email)}</p>
      <p><strong>Phone:</strong> ${escapeHtml(application.phone)}</p>
      <p><strong>Education:</strong> ${escapeHtml(application.education)}</p>
      <p><strong>Experience:</strong></p>
      <p>${escapeHtml(application.experience).replace(/\n/g, "<br />")}</p>
      <p><strong>Cover letter:</strong></p>
      <p>${escapeHtml(application.coverLetter).replace(/\n/g, "<br />")}</p>
      <p><strong>CV:</strong> <a href="${escapeHtml(application.cvUrl)}">${escapeHtml(application.cvUrl)}</a></p>
    `,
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
    const jobId = readText(formData, "job").slice(0, LIMITS.job);
    const job = await getPublishedJobBySlug(jobId);
    if (job?.expired || isJobExpired(job?.expiresAt)) {
      return NextResponse.json(
        { error: "Applications for this role are closed." },
        { status: 400 }
      );
    }
    const fullName = readText(formData, "fullName");
    const email = readText(formData, "email");
    const phone = readText(formData, "phone");
    const education = readText(formData, "education");
    const experience = readText(formData, "experience");
    const coverLetter = readText(formData, "coverLetter");
    const cv = formData.get("cv");

    const validationError = validateApplication({
      job,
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
      console.error("CV upload failed:", uploadError);
      return NextResponse.json(
        { error: "Could not store the CV. Please try again." },
        { status: 500 }
      );
    }

    await dbConnect();

    await JobApplication.create({
      jobId: job.slug,
      fullName,
      email,
      phone,
      education,
      experience,
      coverLetter,
      cvUrl,
    });

    try {
      await sendApplicationEmail({
        jobId: job.slug,
        fullName,
        email,
        phone,
        education,
        experience,
        coverLetter,
        cvUrl,
      });
    } catch (mailError) {
      console.error("Job application email failed:", mailError);
    }

    return NextResponse.json(
      { success: true, message: "Application submitted." },
      { status: 201 }
    );
  } catch (error) {
    console.error("Job application error:", error);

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
