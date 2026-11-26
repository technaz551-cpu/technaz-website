import Link from "next/link";
import CourseDetails from "@/components/courses/CourseDetails";
import { getPublishedCourseBySlug } from "@/lib/courses";
import { getSeoSettings } from "@/lib/getSeoSettings";
import { buildPageMetadata } from "@/lib/pageMetadata";

export async function generateMetadata({ searchParams }) {
  const { course: slug } = await searchParams;
  const course = slug ? await getPublishedCourseBySlug(slug) : null;
  const seo = await getSeoSettings();

  if (!course) {
    return buildPageMetadata(seo, {
      pathname: "/courses/details",
      title: "Course Details | TECHNAZ",
      description: "View a published TECHNAZ course.",
    });
  }

  return buildPageMetadata(seo, {
    pathname: "/courses/details",
    title: `${course.title} | TECHNAZ Courses`,
    description: course.shortDescription,
  });
}

export default async function CourseDetailsPage({ searchParams }) {
  const { course: slug } = await searchParams;
  const course = slug ? await getPublishedCourseBySlug(slug) : null;

  if (!course) {
    return (
      <main className="bg-white">
        <section className="border-b border-brand-border/60 bg-brand-green-light/40 py-16 md:py-24">
          <div className="mx-auto max-w-2xl px-4 text-center sm:px-5">
            <h1 className="text-3xl font-bold text-brand-dark md:text-4xl">
              Course details
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-brand-gray md:text-base">
              Choose a course from the courses page to see its details.
            </p>
            <Link
              href="/courses"
              className="mt-6 inline-flex items-center justify-center rounded-full bg-brand-green px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-green-dark"
            >
              Back to Courses
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return <CourseDetails key={course.slug} course={course} />;
}
