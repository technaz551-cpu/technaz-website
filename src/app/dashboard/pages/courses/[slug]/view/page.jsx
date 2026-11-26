"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useGetCourseQuery } from "@/store/api/technazApi";
import { formatJobDate } from "@/lib/jobDates";
import { formatCourseFee } from "@/lib/courseFee";

export default function ViewCoursePage() {
  const params = useParams();
  const slug = params?.slug;
  const { data, isLoading, isError } = useGetCourseQuery(slug, {
    skip: !slug,
  });
  const course = data?.course;

  if (isLoading) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-brand-green" size={28} />
      </section>
    );
  }

  if (isError || !course) {
    return (
      <section className="relative px-6 py-10 lg:px-10">
        <p className="text-sm text-red-600">Course not found.</p>
        <Link
          href="/dashboard/pages/courses"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-gray hover:text-brand-green"
        >
          <ArrowLeft size={16} />
          All courses
        </Link>
      </section>
    );
  }

  return (
    <section className="relative px-6 py-10 lg:px-10">
      <Link
        href="/dashboard/pages/courses"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-gray hover:text-brand-green"
      >
        <ArrowLeft size={16} />
        All courses
      </Link>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-dark md:text-3xl">
            {course.title}
          </h1>
          <p className="mt-2 text-sm text-brand-gray">
            {course.level} · {course.duration} · {formatCourseFee(course.fee, course.currency)}
          </p>
          <p className="mt-1 text-sm text-brand-gray">
            {formatJobDate(course.startDate)} – {formatJobDate(course.endDate)}
          </p>
        </div>
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            course.published
              ? "bg-brand-green-light text-brand-green-dark"
              : "bg-gray-100 text-brand-gray"
          }`}
        >
          {course.published ? "Published" : "Draft"}
        </span>
      </div>

      <div className="mt-8 max-w-3xl space-y-6 rounded-2xl border border-brand-border bg-white p-6 sm:p-8">
        {course.imageUrl ? (
          <img
            src={course.imageUrl}
            alt=""
            className="h-56 w-full rounded-xl object-cover"
          />
        ) : null}
        <div>
          <h2 className="text-sm font-semibold text-brand-dark">
            Short description
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-brand-gray">
            {course.shortDescription}
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-brand-dark">
            Full description
          </h2>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-brand-gray">
            {course.description}
          </p>
        </div>
      </div>

      <Link
        href={`/dashboard/pages/courses/${course.slug}`}
        className="mt-6 inline-flex items-center justify-center rounded-full bg-brand-green px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-green-dark"
      >
        Edit course
      </Link>
    </section>
  );
}
