import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock, GraduationCap } from "lucide-react";
import { formatCourseFee } from "@/lib/courseFee";

export default function CourseCard({ course }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-brand-border bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-green hover:shadow-[0_16px_40px_rgba(79,168,46,0.12)]">
      <div className="relative h-48 overflow-hidden bg-brand-green-light">
        {course.imageUrl ? (
          <Image
            src={course.imageUrl}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-brand-green">
            <GraduationCap size={36} aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <h2 className="line-clamp-2 min-h-[3.5rem] text-lg font-bold leading-snug text-brand-dark sm:text-xl">
          {course.title}
        </h2>
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-brand-gray">
          {course.shortDescription}
        </p>

        <div className="mt-5 space-y-3 border-t border-brand-border/80 pt-5">
          <p className="flex items-center gap-3 text-sm text-brand-gray">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-green-light text-brand-green">
              <Clock size={16} aria-hidden="true" />
            </span>
            <span className="leading-snug">{course.duration}</span>
          </p>
          <p className="flex items-center justify-between gap-3 text-sm text-brand-gray">
            <span className="font-semibold text-brand-dark">
              {formatCourseFee(course.fee, course.currency)}
            </span>
            <span className="rounded-full bg-brand-green-light px-2.5 py-1 text-xs font-semibold text-brand-green-dark">
              {course.level}
            </span>
          </p>
        </div>

        <div className="mt-auto pt-6">
          <Link
            href={`/courses/details?course=${course.slug}`}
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
