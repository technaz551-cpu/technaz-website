"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import {
  useCreateCareerJobMutation,
  useGetCareerJobQuery,
  useUpdateCareerJobMutation,
} from "@/store/api/technazApi";
import { formatJobDate, toDateInput } from "@/lib/jobDates";

const JOB_TYPES = [
  "Full-time",
  "Part-time",
  "Contract",
  "Casual",
  "Internship",
];

const EMPTY = {
  title: "",
  slug: "",
  location: "",
  type: "Full-time",
  summary: "",
  about: "",
  responsibilities: "",
  requirements: "",
  published: false,
  expiresAt: "",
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

export default function JobForm() {
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();
  const routeSlug = params?.slug;
  const isNew = pathname?.endsWith("/jobs/new") || routeSlug === "new";

  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const { data, isLoading, isError } = useGetCareerJobQuery(routeSlug, {
    skip: isNew || !routeSlug,
  });
  const [createJob] = useCreateCareerJobMutation();
  const [updateJob] = useUpdateCareerJobMutation();

  useEffect(() => {
    if (isNew) {
      setForm(EMPTY);
      return;
    }
    if (isError) {
      setMessage({ type: "error", text: "Job not found." });
      return;
    }
    if (data?.job) {
      setForm({
        title: data.job.title || "",
        slug: data.job.slug || "",
        location: data.job.location || "",
        type: data.job.type || "Full-time",
        summary: data.job.summary || "",
        about: data.job.about || "",
        responsibilities: (data.job.responsibilities || []).join("\n"),
        requirements: (data.job.requirements || []).join("\n"),
        published: Boolean(data.job.published),
        expiresAt: toDateInput(data.job.expiresAt),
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

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    const payload = {
      ...form,
      responsibilities: form.responsibilities,
      requirements: form.requirements,
    };

    try {
      if (isNew) {
        const res = await createJob(payload).unwrap();
        router.replace(`/dashboard/pages/career/jobs/${res.job.slug}`);
        setMessage({ type: "success", text: "Job created." });
      } else {
        const res = await updateJob({ slug: routeSlug, body: payload }).unwrap();
        if (res.job.slug !== routeSlug) {
          router.replace(`/dashboard/pages/career/jobs/${res.job.slug}`);
        }
        setMessage({ type: "success", text: "Job saved." });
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
        href="/dashboard/pages/career/jobs"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-gray hover:text-brand-green"
      >
        <ArrowLeft size={16} />
        All jobs
      </Link>

      <h1 className="mt-4 text-2xl font-bold text-brand-dark md:text-3xl">
        {isNew ? "Add job" : "Edit job"}
      </h1>

      <div className="mt-8 max-w-3xl space-y-5">
        <div>
          <label className="mb-2 block text-sm font-semibold text-brand-dark">
            Title
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => handleTitleChange(e.target.value)}
            className={inputClasses}
          />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-brand-dark">
              Slug
            </label>
            <input
              type="text"
              value={form.slug}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }))
              }
              className={`${inputClasses} font-mono text-xs`}
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-brand-dark">
              Job type
            </label>
            <select
              value={form.type}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, type: e.target.value }))
              }
              className={inputClasses}
            >
              {JOB_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-brand-dark">
            Location
          </label>
          <input
            type="text"
            value={form.location}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, location: e.target.value }))
            }
            className={inputClasses}
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-brand-dark">
            Summary
          </label>
          <textarea
            value={form.summary}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, summary: e.target.value }))
            }
            rows={3}
            className={inputClasses}
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-brand-dark">
            About the role
          </label>
          <textarea
            value={form.about}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, about: e.target.value }))
            }
            rows={4}
            className={inputClasses}
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-brand-dark">
            Responsibilities
          </label>
          <textarea
            value={form.responsibilities}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, responsibilities: e.target.value }))
            }
            rows={5}
            placeholder="One responsibility per line"
            className={inputClasses}
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-brand-dark">
            Requirements
          </label>
          <textarea
            value={form.requirements}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, requirements: e.target.value }))
            }
            rows={5}
            placeholder="One requirement per line"
            className={inputClasses}
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-brand-dark">
            Expiry date
          </label>
          <input
            type="date"
            value={form.expiresAt}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, expiresAt: e.target.value }))
            }
            className={inputClasses}
          />
          <p className="mt-2 text-xs text-brand-gray">
            Applications close after this date. Leave it empty to keep the role open.
          </p>
        </div>

        {!isNew && data?.job ? (
          <p className="text-sm text-brand-gray">
            Posted date:{" "}
            <span className="font-semibold text-brand-dark">
              {formatJobDate(data.job.postedAt || data.job.createdAt) || "Not set"}
            </span>
          </p>
        ) : null}

        <label className="flex items-center gap-2 text-sm font-medium text-brand-dark">
          <input
            type="checkbox"
            checked={form.published}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, published: e.target.checked }))
            }
            className="rounded border-gray-300 text-brand-green"
          />
          Published (visible on /career)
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
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-brand-green px-8 py-3 text-sm font-semibold text-white hover:bg-brand-green-dark disabled:opacity-60"
        >
          {saving && <Loader2 className="animate-spin" size={16} />}
          {saving ? "Saving..." : isNew ? "Create job" : "Save changes"}
        </button>
      </div>
    </section>
  );
}
