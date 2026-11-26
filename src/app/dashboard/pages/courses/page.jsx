"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Eye, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import {
  useDeleteCourseMutation,
  useGetCoursesQuery,
  useSetCoursePublishedMutation,
} from "@/store/api/technazApi";
import { formatJobDate } from "@/lib/jobDates";
import { formatCourseFee } from "@/lib/courseFee";

const COURSE_LEVELS = ["Beginner", "Intermediate", "Advanced", "All levels"];
const PAGE_SIZES = [5, 10, 25, 50];

const inlineControl =
  "rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-dark outline-none transition-all focus:border-brand-green";

function pageNumbers(current, total) {
  const width = 5;
  let start = Math.max(1, current - 2);
  const end = Math.min(total, start + width - 1);
  start = Math.max(1, end - width + 1);
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

export default function CoursesPage() {
  const { data, isLoading, isError, refetch } = useGetCoursesQuery();
  const [deleteCourse] = useDeleteCourseMutation();
  const [setPublished] = useSetCoursePublishedMutation();
  const [busySlug, setBusySlug] = useState(null);
  const [message, setMessage] = useState(null);
  const [courseToDelete, setCourseToDelete] = useState(null);
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);

  const courses = data?.courses || [];
  const query = search.trim().toLowerCase();
  const filtersActive =
    query.length > 0 || levelFilter !== "all" || statusFilter !== "all";

  const filtered = useMemo(() => {
    return courses.filter((course) => {
      const haystack = `${course.title} ${course.shortDescription}`.toLowerCase();
      const matchesSearch = !query || haystack.includes(query);
      const matchesLevel = levelFilter === "all" || course.level === levelFilter;
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "published" ? course.published : !course.published);
      return matchesSearch && matchesLevel && matchesStatus;
    });
  }, [courses, query, levelFilter, statusFilter]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const rangeStart = filtered.length === 0 ? 0 : (currentPage - 1) * pageSize;
  const pageCourses = filtered.slice(rangeStart, rangeStart + pageSize);
  const rangeEnd = rangeStart + pageCourses.length;

  const clearFilters = () => {
    setSearch("");
    setLevelFilter("all");
    setStatusFilter("all");
    setPage(1);
  };

  useEffect(() => {
    if (!courseToDelete) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setCourseToDelete(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [courseToDelete]);

  const handleDelete = async () => {
    const course = courseToDelete;
    if (!course) return;
    setCourseToDelete(null);
    setBusySlug(course.slug);
    setMessage(null);
    try {
      await deleteCourse(course.slug).unwrap();
      setMessage({ type: "success", text: "Course deleted." });
      refetch();
    } catch (err) {
      setMessage({
        type: "error",
        text: err.data?.error || "Delete failed.",
      });
    } finally {
      setBusySlug(null);
    }
  };

  const handlePublish = async (course) => {
    setBusySlug(course.slug);
    setMessage(null);
    try {
      await setPublished({
        slug: course.slug,
        published: !course.published,
      }).unwrap();
      setMessage({
        type: "success",
        text: course.published ? "Course unpublished." : "Course published.",
      });
      refetch();
    } catch (err) {
      setMessage({
        type: "error",
        text: err.data?.error || "Could not update status.",
      });
    } finally {
      setBusySlug(null);
    }
  };

  if (isLoading) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-brand-green" size={28} />
      </section>
    );
  }

  return (
    <section className="relative px-6 py-10 lg:px-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-dark md:text-3xl">
            <span className="text-brand-green">Courses</span>
          </h1>
          <p className="mt-2 text-sm text-brand-gray">
            Add and publish courses for the TECHNAZ website.
          </p>
        </div>
        <Link
          href="/dashboard/pages/courses/new"
          className="inline-flex items-center gap-2 rounded-full bg-brand-green px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-green-dark"
        >
          <Plus size={16} />
          Add course
        </Link>
      </div>

      {isError && (
        <p className="mb-4 text-sm text-red-600">Failed to load courses.</p>
      )}

      <div className="overflow-hidden rounded-2xl border border-brand-border bg-white">
        <div className="grid grid-cols-[auto_minmax(8rem,1fr)] items-center gap-3 border-b border-brand-border px-4 py-3 sm:grid-cols-[auto_minmax(0,1fr)_14rem]">
          <label className="col-start-1 row-start-1 inline-flex shrink-0 items-center gap-2 text-sm text-brand-gray">
            Show
            <select
              value={pageSize}
              onChange={(event) => {
                setPageSize(Number(event.target.value));
                setPage(1);
              }}
              aria-label="Entries per page"
              className={`${inlineControl} w-[4.25rem] py-1.5`}
            >
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
            entries
          </label>

          <div className="col-span-2 row-start-2 flex flex-wrap items-center justify-end gap-2 sm:col-span-1 sm:col-start-2 sm:row-start-1">
            <select
              value={levelFilter}
              onChange={(event) => {
                setLevelFilter(event.target.value);
                setPage(1);
              }}
              aria-label="Level"
              className={`${inlineControl} w-full py-1.5 sm:w-40`}
            >
              <option value="all">Any level</option>
              {COURSE_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(1);
              }}
              aria-label="Status"
              className={`${inlineControl} w-full py-1.5 sm:w-36`}
            >
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
            <button
              type="button"
              onClick={clearFilters}
              disabled={!filtersActive}
              className="rounded-lg border border-brand-border px-3 py-1.5 text-sm font-semibold text-brand-dark hover:border-brand-green hover:text-brand-green disabled:cursor-not-allowed disabled:opacity-50"
            >
              Clear filters
            </button>
          </div>
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search..."
            aria-label="Search by course title"
            className={`${inlineControl} col-start-2 row-start-1 w-full py-1.5 sm:col-start-3`}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="border-b border-brand-border bg-gray-50/80 text-xs uppercase tracking-wide text-brand-gray">
              <tr>
                <th className="px-4 py-3 font-semibold">Title</th>
                <th className="px-4 py-3 font-semibold">Level</th>
                <th className="px-4 py-3 font-semibold">Fee</th>
                <th className="hidden px-4 py-3 font-semibold lg:table-cell">
                  Dates
                </th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageCourses.map((course) => (
                <tr
                  key={course.slug}
                  className="border-b border-brand-border/60 last:border-0"
                >
                  <td className="px-4 py-3 font-medium text-brand-dark">
                    <span>{course.title}</span>
                    <span className="mt-1 block text-xs font-normal text-brand-gray">
                      {course.duration}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-brand-gray">{course.level}</td>
                  <td className="px-4 py-3 text-brand-gray">
                    {formatCourseFee(course.fee, course.currency)}
                  </td>
                  <td className="hidden px-4 py-3 text-brand-gray lg:table-cell">
                    {formatJobDate(course.startDate)} – {formatJobDate(course.endDate)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        course.published
                          ? "bg-brand-green-light text-brand-green-dark"
                          : "bg-gray-100 text-brand-gray"
                      }`}
                    >
                      {course.published ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handlePublish(course)}
                        disabled={busySlug === course.slug}
                        className="rounded-full border border-brand-border px-3 py-1.5 text-xs font-semibold text-brand-dark hover:border-brand-green hover:text-brand-green disabled:opacity-50"
                      >
                        {course.published ? "Unpublish" : "Publish"}
                      </button>
                      <Link
                        href={`/dashboard/pages/courses/${course.slug}/view`}
                        className="rounded-md border border-brand-border p-2 text-brand-gray hover:text-brand-green"
                        title="View"
                      >
                        <Eye size={14} />
                      </Link>
                      <Link
                        href={`/dashboard/pages/courses/${course.slug}`}
                        className="rounded-md border border-brand-border p-2 text-brand-gray hover:text-brand-green"
                        title="Edit"
                      >
                        <Pencil size={14} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setCourseToDelete(course)}
                        disabled={busySlug === course.slug}
                        className="rounded-md border border-red-200 p-2 text-red-500 hover:bg-red-50 disabled:opacity-50"
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pageCourses.length === 0 && (
          <p className="p-8 text-center text-sm text-brand-gray">
            {courses.length === 0
              ? "No courses yet. Add the first course."
              : "No courses match these filters."}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-brand-border px-4 py-3">
          <p className="text-sm text-brand-gray">
            Showing {rangeStart === 0 ? 0 : rangeStart + 1} to {rangeEnd} of{" "}
            {filtered.length} entries
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPage(currentPage - 1)}
              disabled={currentPage <= 1}
              className="rounded-full border border-brand-border px-3 py-1.5 text-xs font-semibold text-brand-dark hover:border-brand-green hover:text-brand-green disabled:cursor-not-allowed disabled:opacity-50"
            >
              Previous
            </button>
            {pageNumbers(currentPage, pageCount).map((number) => (
              <button
                key={number}
                type="button"
                onClick={() => setPage(number)}
                className={`min-w-8 rounded-full px-2.5 py-1.5 text-xs font-semibold ${
                  number === currentPage
                    ? "bg-brand-green text-white"
                    : "border border-brand-border text-brand-dark hover:border-brand-green hover:text-brand-green"
                }`}
              >
                {number}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPage(currentPage + 1)}
              disabled={currentPage >= pageCount}
              className="rounded-full border border-brand-border px-3 py-1.5 text-xs font-semibold text-brand-dark hover:border-brand-green hover:text-brand-green disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {courseToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-brand-dark/40 p-4 sm:items-center"
          onClick={() => setCourseToDelete(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-course-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <h2
              id="delete-course-title"
              className="text-xl font-bold text-brand-dark"
            >
              Delete course?
            </h2>
            <p className="mt-2 text-sm text-brand-gray">{courseToDelete.title}</p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setCourseToDelete(null)}
                className="rounded-full border border-brand-border px-5 py-2.5 text-sm font-semibold text-brand-dark hover:border-brand-green hover:text-brand-green"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {message && (
        <p
          className={`mt-4 text-sm font-medium ${
            message.type === "error" ? "text-red-600" : "text-brand-green"
          }`}
        >
          {message.text}
        </p>
      )}
    </section>
  );
}
