import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import CareerJob from "@/models/CareerJob";
import {
  readCareerJob,
  refreshCareerPages,
  requireCareerAdmin,
  toPlainJob,
} from "@/lib/careerJobs";

export async function GET(_request, { params }) {
  try {
    const admin = await requireCareerAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { slug } = await params;
    await dbConnect();
    const job = await CareerJob.findOne({ slug }).lean();
    if (!job) {
      return NextResponse.json({ error: "Job not found." }, { status: 404 });
    }

    return NextResponse.json({ job: toPlainJob(job) }, { status: 200 });
  } catch (error) {
    console.error("Get career job error:", error);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    const admin = await requireCareerAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { slug } = await params;
    const parsed = readCareerJob(await request.json());
    if (parsed.error) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    await dbConnect();
    const job = await CareerJob.findOne({ slug });
    if (!job) {
      return NextResponse.json({ error: "Job not found." }, { status: 404 });
    }

    if (parsed.value.slug !== slug) {
      const taken = await CareerJob.findOne({ slug: parsed.value.slug });
      if (taken) {
        return NextResponse.json(
          { error: "A job with this slug already exists." },
          { status: 409 }
        );
      }
    }

    const wasPublished = job.published;
    const postedAt = job.postedAt || job.createdAt || new Date();
    Object.assign(job, parsed.value);
    job.postedAt = postedAt;
    if (parsed.value.published && !wasPublished) {
      job.publishedAt = new Date();
    }
    if (!parsed.value.published) {
      job.publishedAt = null;
    }

    await job.save();
    refreshCareerPages();
    return NextResponse.json({ job: toPlainJob(job) }, { status: 200 });
  } catch (error) {
    console.error("Update career job error:", error);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}

export async function PATCH(request, { params }) {
  try {
    const admin = await requireCareerAdmin();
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
    const job = await CareerJob.findOne({ slug });
    if (!job) {
      return NextResponse.json({ error: "Job not found." }, { status: 404 });
    }

    job.published = body.published;
    job.publishedAt = body.published ? job.publishedAt || new Date() : null;
    await job.save();
    refreshCareerPages();

    return NextResponse.json({ job: toPlainJob(job) }, { status: 200 });
  } catch (error) {
    console.error("Publish career job error:", error);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request, { params }) {
  try {
    const admin = await requireCareerAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { slug } = await params;
    await dbConnect();
    const job = await CareerJob.findOneAndDelete({ slug });
    if (!job) {
      return NextResponse.json({ error: "Job not found." }, { status: 404 });
    }

    refreshCareerPages();
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Delete career job error:", error);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}
