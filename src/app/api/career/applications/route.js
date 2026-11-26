import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import CareerJob from "@/models/CareerJob";
import JobApplication from "@/models/JobApplication";
import { requireCareerAdmin } from "@/lib/careerJobs";

const STATUSES = ["Pending", "Reviewed", "Shortlisted", "Rejected"];

function toApplication(doc, titles) {
  const status = STATUSES.includes(doc.status) ? doc.status : "Pending";
  return {
    id: String(doc._id),
    jobId: doc.jobId,
    jobTitle: titles[doc.jobId] || doc.jobId,
    fullName: doc.fullName,
    email: doc.email,
    phone: doc.phone,
    education: doc.education,
    experience: doc.experience,
    coverLetter: doc.coverLetter,
    cvUrl: doc.cvUrl,
    status,
    createdAt: doc.createdAt,
  };
}

export async function GET() {
  try {
    const admin = await requireCareerAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    await dbConnect();
    const applications = await JobApplication.find({})
      .sort({ createdAt: -1 })
      .lean();

    const slugs = [...new Set(applications.map((item) => item.jobId))];
    const jobs = slugs.length
      ? await CareerJob.find({ slug: { $in: slugs } })
          .select("slug title")
          .lean()
      : [];
    const titles = Object.fromEntries(jobs.map((job) => [job.slug, job.title]));

    return NextResponse.json(
      { applications: applications.map((item) => toApplication(item, titles)) },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get career applications error:", error);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}
