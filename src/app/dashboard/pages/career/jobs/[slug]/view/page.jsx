"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useGetCareerJobQuery } from "@/store/api/technazApi";
import { formatJobDate, isJobExpired } from "@/lib/jobDates";

export default function ViewCareerJobPage() {
  const params = useParams();
  const slug = params?.slug;
  const { data, isLoading, isError } = useGetCareerJobQuery(slug, {
    skip: !slug,
  });
  const job = data?.job;

  if (isLoading) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-brand-green" size={28} />
      </section>
    );
  }

  if (isError || !job) {
    return (
      <section className="relative px-6 py-10 lg:px-10">
        <p className="text-sm text-red-600">Job not found.</p>
        <Link
          href="/dashboard/pages/career/jobs"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-gray hover:text-brand-green"
        >
          <ArrowLeft size={16} />
          All jobs
        </Link>
      </section>
    );
  }

  return (
    <section className="relative px-6 py-10 lg:px-10">
      <Link
        href="/dashboard/pages/career/jobs"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-gray hover:text-brand-green"
      >
        <ArrowLeft size={16} />
        All jobs
      </Link>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-dark md:text-3xl">
            {job.title}
          </h1>
          <p className="mt-2 text-sm text-brand-gray">
            {job.location} · {job.type}
          </p>
          <p className="mt-2 text-sm text-brand-gray">
            Posted{" "}
            {formatJobDate(job.postedAt || job.createdAt) || "Not set"}
            {" · "}
            {job.expiresAt
              ? `Expires ${formatJobDate(job.expiresAt)}`
              : "No expiry date"}
            {isJobExpired(job.expiresAt) ? " · Applications closed" : ""}
          </p>
        </div>
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            job.published
              ? "bg-brand-green-light text-brand-green-dark"
              : "bg-gray-100 text-brand-gray"
          }`}
        >
          {job.published ? "Published" : "Draft"}
        </span>
      </div>

      <div className="mt-8 max-w-3xl space-y-6 rounded-2xl border border-brand-border bg-white p-6 sm:p-8">
        <div>
          <h2 className="text-sm font-semibold text-brand-dark">Summary</h2>
          <p className="mt-2 text-sm leading-relaxed text-brand-gray">
            {job.summary}
          </p>
        </div>
        {job.about ? (
          <div>
            <h2 className="text-sm font-semibold text-brand-dark">
              About the role
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-brand-gray">
              {job.about}
            </p>
          </div>
        ) : null}
        <div>
          <h2 className="text-sm font-semibold text-brand-dark">
            Responsibilities
          </h2>
          <ul className="mt-2 space-y-2 text-sm text-brand-gray">
            {(job.responsibilities || []).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-brand-dark">Requirements</h2>
          <ul className="mt-2 space-y-2 text-sm text-brand-gray">
            {(job.requirements || []).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-brand-gray">Job ID: {job.slug}</p>
      </div>

      <Link
        href={`/dashboard/pages/career/jobs/${job.slug}`}
        className="mt-6 inline-flex items-center justify-center rounded-full bg-brand-green px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-green-dark"
      >
        Edit job
      </Link>
    </section>
  );
}
