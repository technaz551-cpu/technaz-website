import mongoose from "mongoose";
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import CareerJob from "@/models/CareerJob";
import JobApplication from "@/models/JobApplication";
import { requireCareerAdmin } from "@/lib/careerJobs";

const STATUSES = ["Pending", "Reviewed", "Shortlisted", "Rejected"];

export async function PATCH(request, { params }) {
  try {
    const admin = await requireCareerAdmin();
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
    const application = await JobApplication.findByIdAndUpdate(
      id,
      { status: body.status },
      { new: true }
    ).lean();

    if (!application) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 });
    }

    const job = await CareerJob.findOne({ slug: application.jobId })
      .select("title")
      .lean();

    return NextResponse.json(
      {
        application: {
          id: String(application._id),
          jobId: application.jobId,
          jobTitle: job?.title || application.jobId,
          fullName: application.fullName,
          email: application.email,
          phone: application.phone,
          education: application.education,
          experience: application.experience,
          coverLetter: application.coverLetter,
          cvUrl: application.cvUrl,
          status: application.status,
          createdAt: application.createdAt,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update career application error:", error);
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

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Application not found." },
        { status: 404 }
      );
    }

    await dbConnect();
    const application = await JobApplication.findByIdAndDelete(id).lean();
    if (!application) {
      return NextResponse.json(
        { error: "Application not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Delete career application error:", error);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}
