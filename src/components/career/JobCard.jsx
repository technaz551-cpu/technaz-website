import Link from "next/link";
import { ArrowRight, Briefcase, Calendar, MapPin } from "lucide-react";
import { formatJobDate } from "@/lib/jobDates";

export default function JobCard({ job }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-brand-border bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-green hover:shadow-[0_16px_40px_rgba(79,168,46,0.12)]">
      <span className="h-1 bg-brand-green" aria-hidden="true" />
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <h2 className="line-clamp-2 min-h-[3.5rem] text-lg font-bold leading-snug text-brand-dark sm:text-xl">
          {job.title}
        </h2>
        {job.postedAt ? (
          <p className="mt-3 flex items-center gap-2 text-xs font-medium text-brand-gray">
            <Calendar size={14} className="text-brand-green" aria-hidden="true" />
            Posted {formatJobDate(job.postedAt)}
          </p>
        ) : null}

        <div className="mt-5 space-y-3 border-t border-brand-border/80 pt-5">
          <p className="flex items-center gap-3 text-sm text-brand-gray">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-green-light text-brand-green">
              <MapPin size={16} aria-hidden="true" />
            </span>
            <span className="min-w-0 leading-snug">{job.location}</span>
          </p>
          <p className="flex items-center gap-3 text-sm text-brand-gray">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-green-light text-brand-green">
              <Briefcase size={16} aria-hidden="true" />
            </span>
            <span className="leading-snug">{job.type}</span>
          </p>
        </div>

        <div className="mt-auto pt-6">
          <Link
            href={`/career/details?job=${job.slug}`}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-green px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-green-dark"
          >
            View Details
            <ArrowRight
              size={16}
              className="transition-transform duration-300 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}
