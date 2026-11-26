"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import {
  useCreateCourseMutation,
  useGetCourseQuery,
  useUpdateCourseMutation,
  useUploadFileMutation,
} from "@/store/api/technazApi";
import { toDateInput } from "@/lib/jobDates";

const COURSE_LEVELS = ["Beginner", "Intermediate", "Advanced", "All levels"];
const COURSE_CURRENCIES = ["PKR", "AUD"];

const EMPTY = {
  title: "",
  slug: "",
  imageUrl: "",
  shortDescription: "",
  description: "",
  duration: "",
  fee: "",
  currency: "AUD",
  level: "Beginner",
  startDate: "",
  endDate: "",
  published: false,
};

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function CourseForm() {
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();
  const routeSlug = params?.slug;
  const isNew = pathname?.endsWith("/courses/new") || routeSlug === "new";

  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState(null);

  const { data, isLoading, isError } = useGetCourseQuery(routeSlug, {
    skip: isNew || !routeSlug,
  });
  const [createCourse] = useCreateCourseMutation();
  const [updateCourse] = useUpdateCourseMutation();
  const [uploadFile] = useUploadFileMutation();

  useEffect(() => {
    if (isNew) {
      setForm(EMPTY);
      return;
    }
    if (isError) {
      setMessage({ type: "error", text: "Course not found." });
      return;
    }
    if (data?.course) {
      setForm({
        title: data.course.title || "",
        slug: data.course.slug || "",
        imageUrl: data.course.imageUrl || "",
        shortDescription: data.course.shortDescription || "",
        description: data.course.description || "",
        duration: data.course.duration || "",
        fee: data.course.fee ?? "",
        currency: data.course.currency === "PKR" ? "PKR" : "AUD",
        level: data.course.level || "Beginner",
        startDate: toDateInput(data.course.startDate),
        endDate: toDateInput(data.course.endDate),
        published: Boolean(data.course.published),
      });
    }
  }, [data, isError, isNew]);

  const inputClasses =
    "w-full rounded-lg border border-dashed border-brand-border bg-white px-4 py-3 text-sm outline-none transition-all focus:border-brand-green focus:shadow-lg";

  const handleTitleChange = (title) => {
    setForm((prev) => {
      const autoSlug =
        isNew && (!prev.slug || prev.slug === slugify(prev.title));
      return {
        ...prev,
        title,
        slug: autoSlug ? slugify(title) : prev.slug,
      };
    });
  };

  const handleImage = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setMessage({ type: "error", text: "Course image must be an image file." });
      event.target.value = "";
      return;
    }
    setUploading(true);
    setMessage(null);
    try {
      const res = await uploadFile(file).unwrap();
      setForm((prev) => ({ ...prev, imageUrl: res.url }));
    } catch (err) {
      setMessage({
        type: "error",
        text: err.data?.error || "Image upload failed.",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      if (isNew) {
        const res = await createCourse(form).unwrap();
        router.replace(`/dashboard/pages/courses/${res.course.slug}`);
        setMessage({ type: "success", text: "Course created." });
      } else {
        const res = await updateCourse({ slug: routeSlug, body: form }).unwrap();
        if (res.course.slug !== routeSlug) {
          router.replace(`/dashboard/pages/courses/${res.course.slug}`);
        }
        setMessage({ type: "success", text: "Course saved." });
      }
    } catch (err) {
      setMessage({
        type: "error",
        text: err.data?.error || err.message || "Save failed.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (!isNew && isLoading) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-brand-green" size={28} />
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

      <h1 className="mt-4 text-2xl font-bold text-brand-dark md:text-3xl">
        {isNew ? "Add course" : "Edit course"}
      </h1>

      <div className="mt-8 max-w-3xl space-y-5">
        <div>
          <label className="mb-2 block text-sm font-semibold text-brand-dark">
            Course title
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => handleTitleChange(e.target.value)}
            className={inputClasses}
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-brand-dark">
            Course image
          </label>
          {form.imageUrl ? (
            <img
              src={form.imageUrl}
              alt=""
              className="mb-3 h-40 w-full max-w-sm rounded-lg border border-dashed border-brand-border object-cover"
            />
          ) : null}
          <input
            type="file"
            accept="image/*"
            onChange={handleImage}
            disabled={uploading}
            className="block w-full text-sm text-brand-dark file:mr-4 file:rounded-full file:border-0 file:bg-brand-green file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-brand-green-dark"
          />
          {uploading ? (
            <p className="mt-2 text-xs text-brand-gray">Uploading image...</p>
          ) : null}
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-brand-dark">
            Short description
          </label>
          <textarea
            value={form.shortDescription}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, shortDescription: e.target.value }))
            }
            rows={3}
            className={inputClasses}
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-brand-dark">
            Full description
          </label>
          <textarea
            value={form.description}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, description: e.target.value }))
            }
            rows={6}
            className={inputClasses}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-brand-dark">
              Duration
            </label>
            <input
              type="text"
              value={form.duration}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, duration: e.target.value }))
              }
              placeholder="6 weeks"
              className={inputClasses}
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-brand-dark">
              Fee
            </label>
            <div className="flex">
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.fee}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, fee: e.target.value }))
                }
                aria-label="Course fee"
                className={inputClasses}
                style={{ width: "70%", minWidth: 0 }}
              />
              <select
                value={form.currency}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, currency: e.target.value }))
                }
                aria-label="Currency"
                className={inputClasses}
                style={{ width: "30%", maxWidth: "120px" }}
              >
                {COURSE_CURRENCIES.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label className="mb-2 block text-sm font-semibold text-brand-dark">
              Level
            </label>
            <select
              value={form.level}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, level: e.target.value }))
              }
              className={inputClasses}
            >
              {COURSE_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-brand-dark">
              Start date
            </label>
            <input
              type="date"
              value={form.startDate}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, startDate: e.target.value }))
              }
              className={inputClasses}
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-brand-dark">
              End date
            </label>
            <input
              type="date"
              value={form.endDate}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, endDate: e.target.value }))
              }
              className={inputClasses}
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm font-medium text-brand-dark">
          <input
            type="checkbox"
            checked={form.published}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, published: e.target.checked }))
            }
            className="rounded border-gray-300 text-brand-green"
          />
          Published
        </label>

        {message && (
          <p
            className={`text-sm font-medium ${
              message.type === "error" ? "text-red-600" : "text-brand-green"
            }`}
          >
            {message.text}
          </p>
        )}

        <button
          type="button"
          onClick={handleSave}
          disabled={saving || uploading}
          className="inline-flex items-center gap-2 rounded-full bg-brand-green px-8 py-3 text-sm font-semibold text-white hover:bg-brand-green-dark disabled:opacity-60"
        >
          {(saving || uploading) && <Loader2 className="animate-spin" size={16} />}
          {saving ? "Saving..." : isNew ? "Create course" : "Save changes"}
        </button>
      </div>
    </section>
  );
}
