import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { verifyAuthToken, AUTH_COOKIE_NAME } from "@/lib/auth";
import { parseExpiryDate } from "@/lib/jobDates";

export const COURSE_LEVELS = [
  "Beginner",
  "Intermediate",
  "Advanced",
  "All levels",
];

export const COURSE_CURRENCIES = ["PKR", "AUD"];

const RESERVED_SLUGS = new Set(["new", "applications"]);

export function slugifyCourse(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function toPlainCourse(doc) {
  return JSON.parse(JSON.stringify(doc));
}

export async function requireCourseAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  return verifyAuthToken(token);
}

export function refreshCoursePages() {
  try {
    revalidatePath("/dashboard/pages/courses");
    revalidatePath("/courses");
    revalidatePath("/courses/details");
  } catch (error) {
    console.error("Course revalidate error:", error);
  }
}

export function readCourse(body) {
  const title = String(body.title || "").trim();
  const slug = slugifyCourse(body.slug || title);
  const imageUrl = String(body.imageUrl || "").trim();
  const shortDescription = String(body.shortDescription || "").trim();
  const description = String(body.description || "").trim();
  const duration = String(body.duration || "").trim();
  const level = String(body.level || "").trim();
  const currency = String(body.currency || "AUD").trim().toUpperCase();
  const published = Boolean(body.published);
  const feeValue = body.fee === "" || body.fee === null || body.fee === undefined
    ? NaN
    : Number(body.fee);
  const start = parseExpiryDate(body.startDate);
  const end = parseExpiryDate(body.endDate);

  if (!title) return { error: "Course title is required." };
  if (!slug || RESERVED_SLUGS.has(slug)) return { error: "Choose a different course title." };
  if (imageUrl && !/^https?:\/\//i.test(imageUrl)) {
    return { error: "Course image must be an uploaded image." };
  }
  if (!shortDescription) return { error: "Short description is required." };
  if (shortDescription.length > 400) return { error: "Short description is too long." };
  if (!description) return { error: "Full description is required." };
  if (!duration) return { error: "Duration is required." };
  if (duration.length > 80) return { error: "Duration is too long." };
  if (!Number.isFinite(feeValue) || feeValue < 0) {
    return { error: "Enter a valid fee." };
  }
  if (!COURSE_CURRENCIES.includes(currency)) {
    return { error: "Choose PKR or AUD." };
  }
  if (!COURSE_LEVELS.includes(level)) return { error: "Choose a valid level." };
  if (!body.startDate) return { error: "Start date is required." };
  if (start.error) return { error: "Enter a valid start date." };
  if (!body.endDate) return { error: "End date is required." };
  if (end.error) return { error: "Enter a valid end date." };
  if (end.value < start.value) {
    return { error: "End date must be on or after the start date." };
  }

  return {
    value: {
      title,
      slug,
      imageUrl,
      shortDescription,
      description,
      duration,
      fee: Math.round(feeValue * 100) / 100,
      currency,
      level,
      startDate: start.value,
      endDate: end.value,
      published,
    },
  };
}
