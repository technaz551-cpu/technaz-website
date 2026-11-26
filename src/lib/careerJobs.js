import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { verifyAuthToken, AUTH_COOKIE_NAME } from "@/lib/auth";
import { parseExpiryDate } from "@/lib/jobDates";

export const JOB_TYPES = [
  "Full-time",
  "Part-time",
  "Contract",
  "Casual",
  "Internship",
];

export function slugifyJob(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function toJobList(value) {
  const source = Array.isArray(value) ? value : String(value || "").split("\n");
  return source.map((item) => String(item).trim()).filter(Boolean);
}

export function toPlainJob(doc) {
  return JSON.parse(JSON.stringify(doc));
}

export async function requireCareerAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  return verifyAuthToken(token);
}

export function refreshCareerPages() {
  try {
    revalidatePath("/career");
    revalidatePath("/career/details");
  } catch (error) {
    console.error("Career revalidate error:", error);
  }
}

export function readCareerJob(body) {
  const title = String(body.title || "").trim();
  const slug = slugifyJob(body.slug || title);
  const location = String(body.location || "").trim();
  const type = String(body.type || "").trim();
  const summary = String(body.summary || "").trim();
  const about = String(body.about || "").trim();
  const responsibilities = toJobList(body.responsibilities);
  const requirements = toJobList(body.requirements);
  const published = Boolean(body.published);
  const expiry = parseExpiryDate(body.expiresAt);

  if (!title) return { error: "Title is required." };
  if (!slug) return { error: "Slug is required." };
  if (!location) return { error: "Location is required." };
  if (!JOB_TYPES.includes(type)) return { error: "Choose a valid job type." };
  if (!summary) return { error: "Summary is required." };
  if (expiry.error) return { error: expiry.error };

  return {
    value: {
      title,
      slug,
      location,
      type,
      summary,
      about,
      responsibilities,
      requirements,
      published,
      expiresAt: expiry.value,
    },
  };
}
