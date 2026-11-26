import Link from "next/link";
import JobDetails from "@/components/career/JobDetails";
import { getPublishedJobBySlug } from "@/lib/careers";
import { getSeoSettings } from "@/lib/getSeoSettings";
import { buildPageMetadata } from "@/lib/pageMetadata";

export async function generateMetadata({ searchParams }) {
  const { job: slug } = await searchParams;
  const job = slug ? await getPublishedJobBySlug(slug) : null;
  const seo = await getSeoSettings();

  if (!job) {
    return buildPageMetadata(seo, {
      pathname: "/career/details",
      title: "Job Details | TECHNAZ",
      description: "View an open TECHNAZ role and submit an application.",
    });
  }

  return buildPageMetadata(seo, {
    pathname: "/career/details",
    title: `${job.title} | Careers at TECHNAZ`,
    description: job.summary,
  });
}

export default async function CareerDetailsPage({ searchParams }) {
  const { job: slug } = await searchParams;
  const job = slug ? await getPublishedJobBySlug(slug) : null;

  if (!job) {
    return (
      <main className="bg-white">
        <section className="border-b border-brand-border/60 bg-brand-green-light/40 py-16 md:py-24">
          <div className="mx-auto max-w-2xl px-4 text-center sm:px-5">
            <h1 className="text-3xl font-bold text-brand-dark md:text-4xl">
              Job details
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-brand-gray md:text-base">
              Choose a role from the careers page to see its details.
            </p>
            <Link
              href="/career"
              className="mt-6 inline-flex items-center justify-center rounded-full bg-brand-green px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-green-dark"
            >
              Back to Careers
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return <JobDetails key={job.slug} job={job} />;
}
