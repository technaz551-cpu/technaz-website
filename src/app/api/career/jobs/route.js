import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import CareerJob from "@/models/CareerJob";
import { getPublishedJobs } from "@/lib/careers";
import {
  readCareerJob,
  refreshCareerPages,
  requireCareerAdmin,
  toPlainJob,
} from "@/lib/careerJobs";

export async function GET() {
  try {
    const admin = await requireCareerAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    await getPublishedJobs();
    await dbConnect();

    const jobs = await CareerJob.find({}).sort({ updatedAt: -1 }).lean();
    return NextResponse.json({ jobs: jobs.map(toPlainJob) }, { status: 200 });
  } catch (error) {
    console.error("Get career jobs error:", error);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const admin = await requireCareerAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const parsed = readCareerJob(await request.json());
    if (parsed.error) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    await dbConnect();
    const taken = await CareerJob.findOne({ slug: parsed.value.slug });
    if (taken) {
      return NextResponse.json(
        { error: "A job with this slug already exists." },
        { status: 409 }
      );
    }

    const job = await CareerJob.create({
      ...parsed.value,
      postedAt: new Date(),
      publishedAt: parsed.value.published ? new Date() : null,
    });

    refreshCareerPages();
    return NextResponse.json({ job: toPlainJob(job) }, { status: 201 });
  } catch (error) {
    console.error("Create career job error:", error);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}
