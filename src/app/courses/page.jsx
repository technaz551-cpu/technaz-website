import CourseCard from "@/components/courses/CourseCard";
import { getPublishedCourses } from "@/lib/courses";
import { getSeoSettings } from "@/lib/getSeoSettings";
import { buildPageMetadata } from "@/lib/pageMetadata";

export async function generateMetadata() {
  const seo = await getSeoSettings();
  return buildPageMetadata(seo, {
    pathname: "/courses",
    title: "Courses at TECHNAZ",
    description:
      "Explore published TECHNAZ courses, including duration, level, and fees.",
  });
}

export default async function CoursesPage() {
  const courses = await getPublishedCourses();

  return (
    <main className="bg-white">
      <section className="border-b border-brand-border/60 bg-brand-green-light/40 py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-5 lg:px-6">
          <h1 className="text-3xl font-bold text-brand-dark md:text-4xl">
            Learn with <span className="text-brand-green">TECHNAZ</span>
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
            Practical courses for people who want to build software, design
            products, and grow their technical skills with TECHNAZ.
          </p>
        </div>
      </section>

      <section className="py-12 md:py-16" aria-labelledby="courses-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-5 lg:px-6">
          <h2 id="courses-heading" className="sr-only">
            Published courses
          </h2>
          {courses.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {courses.map((course) => (
                <CourseCard key={course.slug} course={course} />
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-brand-border bg-brand-green-light/30 p-12 text-center text-sm text-brand-gray">
              New courses will appear here once they are published.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
