import JobCard from "@/components/career/JobCard";
import { getPublishedJobs } from "@/lib/careers";
import { getSeoSettings } from "@/lib/getSeoSettings";
import { buildPageMetadata } from "@/lib/pageMetadata";

export async function generateMetadata() {
  const seo = await getSeoSettings();
  return buildPageMetadata(seo, {
    pathname: "/career",
    title: "Careers at TECHNAZ | Build Your Career",
    description:
      "Explore open roles at TECHNAZ and build your career in software development, design, and cloud technology.",
  });
}

export default async function CareerPage() {
  const jobs = await getPublishedJobs();
  return (
    <main className="bg-white">
      <section className="border-b border-brand-border/60 bg-brand-green-light/40 py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-5 lg:px-6">
          <h1 className="text-3xl font-bold text-brand-dark md:text-4xl">
            Build Your Career with{" "}
            <span className="text-brand-green">TECHNAZ</span>
          </h1>
          <div
            className="mt-3 flex items-center justify-center"
            aria-hidden="true"
          >
            <span className="text-base leading-none text-brand-green">◆</span>
            <span className="mx-2 h-[1.5px] w-16 bg-brand-green sm:w-24" />
            <span className="text-base leading-none text-brand-green">➤</span>
          </div>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-brand-gray md:text-base">
            Join a team that designs, builds, and scales technology for growing
            businesses. We look for people who take ownership, communicate
            clearly, and care about the products they ship.
          </p>
        </div>
      </section>

      <section className="py-12 md:py-16" aria-labelledby="open-roles-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-5 lg:px-6">
          <h2 id="open-roles-heading" className="sr-only">
            Open roles
          </h2>
          {jobs.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {jobs.map((job) => (
                <JobCard key={job.slug} job={job} />
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-brand-border bg-brand-green-light/30 p-12 text-center text-sm text-brand-gray">
              There are no open roles at the moment. Please check back soon.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
