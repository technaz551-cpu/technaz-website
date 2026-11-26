import mongoose from "mongoose";
import dbConnect from "@/lib/dbConnect";
import CareerJob from "@/models/CareerJob";
import { isJobExpired } from "@/lib/jobDates";

const SEED_JOBS = [
  {
    slug: "software-engineer",
    title: "Software Engineer",
    location: "Campbellfield, VIC",
    type: "Full-time",
    summary:
      "Build reliable software with the TECHNAZ team, from first design through launch and ongoing improvement.",
    about:
      "You will work with designers, engineers, and clients to turn business needs into software that is clear to use and straightforward to maintain. The role is based at our Campbellfield studio, with room to collaborate across projects in Australia.",
    responsibilities: [
      "Design, build, and test features for web and custom software projects",
      "Work with the team to shape requirements before development starts",
      "Review code and keep delivery steady across each project stage",
      "Help improve existing products after they go live",
    ],
    requirements: [
      "Experience building production software with modern web technologies",
      "Clear written and spoken communication with teammates and clients",
      "Care for quality, testing, and maintainable code",
      "Eligibility to work in Australia",
    ],
    published: true,
    publishedAt: new Date(),
    postedAt: new Date(),
  },
  {
    slug: "ui-ux-designer",
    title: "UI/UX Designer",
    location: "Melbourne, VIC",
    type: "Full-time",
    summary:
      "Shape interfaces and user flows for products TECHNAZ designs, builds, and scales.",
    about:
      "You will turn project goals into interfaces that are easy to understand and practical to build. You will work closely with engineers and stakeholders in Melbourne, from early sketches through to the screens that ship.",
    responsibilities: [
      "Map user flows and structure screens around real business tasks",
      "Design interfaces that match the TECHNAZ visual system",
      "Prepare clear specs and assets for development",
      "Refine designs from feedback during delivery",
    ],
    requirements: [
      "A portfolio of product or web interface work",
      "Experience with modern design tools and responsive layouts",
      "Ability to explain design decisions in plain language",
      "Eligibility to work in Australia",
    ],
    published: true,
    publishedAt: new Date(),
    postedAt: new Date(),
  },
  {
    slug: "cloud-devops-engineer",
    title: "Cloud & DevOps Engineer",
    location: "Remote, Australia",
    type: "Contract",
    summary:
      "Support cloud environments and delivery pipelines for TECHNAZ client projects.",
    about:
      "You will help teams ship and run software on reliable cloud infrastructure. The contract is remote within Australia, with regular contact with the engineering team on releases, environments, and day-to-day reliability.",
    responsibilities: [
      "Set up and maintain cloud environments for client projects",
      "Improve build, test, and release pipelines",
      "Keep deployments repeatable and easy to recover",
      "Work with engineers on performance and operational issues",
    ],
    requirements: [
      "Hands-on experience with cloud platforms and deployment pipelines",
      "Comfort supporting live systems and documenting how they run",
      "Clear communication with a distributed engineering team",
      "Eligibility to work in Australia",
    ],
    published: true,
    publishedAt: new Date(),
    postedAt: new Date(),
  },
];

function toPlain(doc) {
  if (!doc) return null;
  return JSON.parse(JSON.stringify(doc));
}

export function toPublicJob(doc) {
  if (!doc) return null;
  return {
    slug: doc.slug,
    title: doc.title,
    location: doc.location,
    type: doc.type,
    summary: doc.summary || "",
    about: doc.about || "",
    responsibilities: doc.responsibilities || [],
    requirements: doc.requirements || [],
    postedAt: doc.postedAt || doc.createdAt || doc.publishedAt || null,
    expiresAt: doc.expiresAt || null,
    expired: isJobExpired(doc.expiresAt),
  };
}

async function ensureCareerJobs() {
  await dbConnect();
  const existing = await mongoose.connection
    .collection("career_setup")
    .findOne({ key: "jobs" });
  if (existing?.seeded) return;

  const count = await CareerJob.countDocuments();
  if (count === 0) {
    await CareerJob.insertMany(SEED_JOBS);
  }

  await mongoose.connection.collection("career_setup").updateOne(
    { key: "jobs" },
    { $set: { seeded: true } },
    { upsert: true }
  );
}

export async function getPublishedJobs() {
  await ensureCareerJobs();
  const jobs = await CareerJob.find({ published: true })
    .sort({ publishedAt: -1, createdAt: -1 })
    .lean();
  return jobs.map(toPublicJob);
}

export async function getPublishedJobBySlug(slug) {
  if (!slug) return null;
  await ensureCareerJobs();
  const job = await CareerJob.findOne({ slug, published: true }).lean();
  return toPublicJob(job);
}
