import http from "node:http";
import https from "node:https";
import mongoose from "mongoose";
import { NextResponse } from "next/server";
import cloudinary from "@/lib/cloudinary";
import dbConnect from "@/lib/dbConnect";
import CourseApplication from "@/models/CourseApplication";
import { requireCourseAdmin } from "@/lib/courseAdmin";

function fileName(name) {
  const safe = String(name || "candidate")
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-|-$/g, "");
  return `${safe || "candidate"}-CV.pdf`;
}

function pdfCandidates(rawUrl) {
  const stored = String(rawUrl || "").trim();
  const urls = [];
  if (!stored) return urls;

  try {
    const parsed = new URL(stored);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return urls;
    urls.push(parsed.toString());
    if (parsed.protocol === "http:") {
      parsed.protocol = "https:";
      urls.push(parsed.toString());
    }

    const match = parsed.pathname.match(
      /^\/[^/]+\/(raw|image|video)\/upload\/(?:v\d+\/)?(.+)$/
    );
    if (parsed.hostname === "res.cloudinary.com" && match) {
      const publicId = decodeURIComponent(match[2]);
      const ids = [publicId];
      if (!publicId.toLowerCase().endsWith(".pdf")) ids.push(`${publicId}.pdf`);
      const { api_key: apiKey, api_secret: apiSecret } = cloudinary.config();
      for (const id of ids) {
        urls.unshift(
          cloudinary.utils.private_download_url(id, undefined, {
            resource_type: match[1],
            type: "upload",
            expires_at: Math.floor(Date.now() / 1000) + 300,
            api_key: apiKey,
            api_secret: apiSecret,
          })
        );
      }
    }
  } catch {
    return [];
  }

  return [...new Set(urls)];
}

function requestOnce(url) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith("http:") ? http : https;
    const req = client.get(url, (response) => {
      const chunks = [];
      response.on("data", (chunk) => chunks.push(chunk));
      response.on("end", () => {
        resolve({
          status: response.statusCode || 0,
          location: response.headers.location,
          body: Buffer.concat(chunks),
        });
      });
    });
    req.setTimeout(20000, () => req.destroy(new Error("CV download timed out.")));
    req.on("error", reject);
  });
}

async function readPdf(url, redirects = 0) {
  const response = await requestOnce(url);
  if (
    response.status >= 300 &&
    response.status < 400 &&
    response.location &&
    redirects < 4
  ) {
    return readPdf(new URL(response.location, url).toString(), redirects + 1);
  }
  if (response.status !== 200) {
    const detail = response.body
      .subarray(0, 140)
      .toString("utf8")
      .replace(/\s+/g, " ");
    console.error("CV download failed", response.status, detail.slice(0, 120));
    return null;
  }
  if (response.body.length < 5 || response.body.length > 8 * 1024 * 1024) {
    return null;
  }
  if (!response.body.subarray(0, 4).equals(Buffer.from("%PDF"))) {
    console.error(
      "CV download was not a PDF",
      response.body.subarray(0, 20).toString("utf8")
    );
    return null;
  }
  return response.body;
}

export async function GET(request, { params }) {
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
    const application = await CourseApplication.findById(id)
      .select("fullName cvUrl")
      .lean();
    if (!application) {
      return NextResponse.json(
        { error: "Application not found." },
        { status: 404 }
      );
    }

    const candidates = pdfCandidates(application.cvUrl);
    if (!candidates.length) {
      return NextResponse.json(
        { error: "CV file is missing for this application." },
        { status: 404 }
      );
    }

    let pdf = null;
    for (const url of candidates) {
      try {
        pdf = await readPdf(url);
      } catch {
        pdf = null;
      }
      if (pdf) break;
    }

    if (!pdf) {
      return NextResponse.json(
        { error: "The CV file could not be opened." },
        { status: 502 }
      );
    }

    const download = new URL(request.url).searchParams.get("download") === "1";
    const name = fileName(application.fullName);

    return new NextResponse(new Uint8Array(pdf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${name}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Open course CV error:", error);
    return NextResponse.json(
      { error: "The CV file could not be opened." },
      { status: 500 }
    );
  }
}
