"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, MapPin } from "lucide-react";
import { formatJobDate } from "@/lib/jobDates";

const EMPTY_FORM = {
  fullName: "",
  email: "",
  phone: "",
  education: "",
  experience: "",
  coverLetter: "",
};

const inputClasses =
  "w-full rounded-lg border border-dashed border-brand-border px-4 py-3 text-sm outline-none transition-all focus:border-brand-green focus:shadow-lg";

export default function JobDetails({ job }) {
  const closeRef = useRef(null);
  const [showForm, setShowForm] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [cv, setCv] = useState(null);

  useEffect(() => {
    setShowForm(false);
    setShowSuccess(false);
    setSubmitting(false);
    setError("");
    setForm(EMPTY_FORM);
    setCv(null);
  }, [job.slug]);

  useEffect(() => {
    if (!showSuccess) return undefined;
    closeRef.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === "Escape") setShowSuccess(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showSuccess]);

  const openForm = () => {
    if (job.expired) return;
    setShowForm(true);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const backToDetails = () => {
    setShowForm(false);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleFile = (event) => {
    const file = event.target.files?.[0] || null;
    if (
      file &&
      file.type &&
      file.type !== "application/pdf" &&
      file.type !== "application/x-pdf" &&
      file.type !== "application/octet-stream"
    ) {
      setCv(null);
      setError("CV must be a PDF file.");
      event.target.value = "";
      return;
    }
    setError("");
    setCv(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!cv) {
      setError("Upload your CV as a PDF.");
      return;
    }

    if (
      cv.type &&
      cv.type !== "application/pdf" &&
      cv.type !== "application/x-pdf" &&
      cv.type !== "application/octet-stream"
    ) {
      setError("CV must be a PDF file.");
      return;
    }

    if (!cv.name.toLowerCase().endsWith(".pdf")) {
      setError("CV must be a PDF file.");
      return;
    }

    if (cv.size > 5 * 1024 * 1024) {
      setError("CV must be a PDF of 5 MB or smaller.");
      return;
    }

    const body = new FormData();
    body.append("job", job.slug);
    body.append("fullName", form.fullName);
    body.append("email", form.email);
    body.append("phone", form.phone);
    body.append("education", form.education);
    body.append("experience", form.experience);
    body.append("coverLetter", form.coverLetter);
    body.append("cv", cv);

    setSubmitting(true);
    try {
      const response = await fetch("/api/career/apply", {
        method: "POST",
        body,
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        return;
      }
      setForm(EMPTY_FORM);
      setCv(null);
      setShowForm(false);
      setShowSuccess(true);
      if (event.target && typeof event.target.reset === "function") {
        event.target.reset();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="bg-white">
      {showForm && !job.expired ? (
      <section className="py-12 md:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-5 lg:px-6">
          <button
            type="button"
            onClick={backToDetails}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-gray transition-colors hover:text-brand-green"
          >
            <ArrowLeft size={16} />
            Back to Job Details
          </button>

          <form
            onSubmit={handleSubmit}
            className="mt-6 rounded-2xl border border-brand-border/35 bg-white p-6 shadow-sm sm:p-8"
          >
            <h1 className="text-lg font-bold text-brand-dark sm:text-xl">
              Apply for {job.title}
            </h1>
            <p className="mt-2 text-sm text-brand-gray">
              {job.location} · {job.type}
            </p>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-1">
                <label htmlFor="fullName" className="mb-2 block text-sm font-semibold text-brand-dark">
                  Full Name
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  value={form.fullName}
                  onChange={handleChange}
                  required
                  autoComplete="name"
                  className={inputClasses}
                />
              </div>
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-semibold text-brand-dark">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                  className={inputClasses}
                />
              </div>
              <div>
                <label htmlFor="phone" className="mb-2 block text-sm font-semibold text-brand-dark">
                  Phone
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  autoComplete="tel"
                  className={inputClasses}
                />
              </div>
              <div>
                <label htmlFor="education" className="mb-2 block text-sm font-semibold text-brand-dark">
                  Education
                </label>
                <input
                  id="education"
                  name="education"
                  type="text"
                  value={form.education}
                  onChange={handleChange}
                  required
                  className={inputClasses}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="experience" className="mb-2 block text-sm font-semibold text-brand-dark">
                  Experience
                </label>
                <textarea
                  id="experience"
                  name="experience"
                  value={form.experience}
                  onChange={handleChange}
                  required
                  rows={4}
                  className={`${inputClasses} resize-y`}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="cv" className="mb-2 block text-sm font-semibold text-brand-dark">
                  CV Upload (PDF)
                </label>
                <input
                  id="cv"
                  name="cv"
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleFile}
                  required
                  className="block w-full text-sm text-brand-dark file:mr-4 file:rounded-full file:border-0 file:bg-brand-green file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-brand-green-dark"
                />
                <p className="mt-2 text-xs text-brand-gray">PDF only, up to 5 MB.</p>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="coverLetter" className="mb-2 block text-sm font-semibold text-brand-dark">
                  Cover Letter
                </label>
                <textarea
                  id="coverLetter"
                  name="coverLetter"
                  value={form.coverLetter}
                  onChange={handleChange}
                  required
                  rows={5}
                  className={`${inputClasses} resize-y`}
                />
              </div>
            </div>

            {error ? (
              <p className="mt-4 text-sm font-medium text-red-600" role="alert">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 inline-flex items-center justify-center rounded-full bg-brand-green px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-green-dark disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Submit application"}
            </button>
          </form>
        </div>
      </section>
      ) : (
      <>
      <section className="border-b border-brand-border/60 bg-brand-green-light/40 py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-5 lg:px-6">
          <Link
            href="/career"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-gray transition-colors hover:text-brand-green"
          >
            <ArrowLeft size={16} />
            Back to Careers
          </Link>

          <h1 className="mt-6 max-w-3xl text-3xl font-bold text-brand-dark md:text-4xl">
            {job.title}
          </h1>
          <div className="mt-3 flex max-w-md items-center" aria-hidden="true">
            <span className="text-base leading-none text-brand-green">◆</span>
            <span className="mx-2 h-[1.5px] flex-1 bg-brand-green" />
            <span className="text-base leading-none text-brand-green">➤</span>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-white px-3 py-1.5 text-xs font-semibold text-brand-dark">
              <MapPin size={14} className="text-brand-green" aria-hidden="true" />
              {job.location}
            </span>
            <span className="inline-flex rounded-full bg-brand-green-light px-3 py-1.5 text-xs font-semibold text-brand-green-dark">
              {job.type}
            </span>
            {job.postedAt ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-white px-3 py-1.5 text-xs font-semibold text-brand-dark">
                <Calendar size={14} className="text-brand-green" aria-hidden="true" />
                Posted {formatJobDate(job.postedAt)}
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-white px-3 py-1.5 text-xs font-semibold text-brand-dark">
              <Calendar size={14} className="text-brand-green" aria-hidden="true" />
              {job.expiresAt
                ? `Expires ${formatJobDate(job.expiresAt)}`
                : "No expiry date"}
            </span>
          </div>

          <p className="mt-6 max-w-2xl text-sm leading-relaxed text-brand-gray md:text-base">
            {job.summary}
          </p>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-5 lg:grid-cols-2 lg:gap-8 lg:px-6">
          <article className="rounded-2xl border border-brand-border bg-white p-6 shadow-sm md:p-8">
            <h2 className="text-lg font-bold text-brand-dark sm:text-xl">
              About the role
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-brand-dark/80 md:text-base">
              {job.about}
            </p>
            <h3 className="mt-8 text-base font-bold text-brand-dark">
              What you will do
            </h3>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-brand-dark/80 md:text-base">
              {job.responsibilities.map((item) => (
                <li key={item} className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-green" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="rounded-2xl border border-brand-border bg-white p-6 shadow-sm md:p-8">
            <h2 className="text-lg font-bold text-brand-dark sm:text-xl">
              What we are looking for
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-brand-dark/80 md:text-base">
              {job.requirements.map((item) => (
                <li key={item} className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-green" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>

        <div className="mx-auto mt-10 max-w-3xl px-4 text-center sm:px-5 lg:px-6">
          {job.expired ? (
            <button
              type="button"
              disabled
              className="inline-flex cursor-not-allowed items-center justify-center rounded-full bg-brand-green px-8 py-3 text-sm font-semibold text-white opacity-60"
            >
              Applications Closed
            </button>
          ) : (
            <button
              type="button"
              onClick={openForm}
              className="inline-flex items-center justify-center rounded-full bg-brand-green px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-green-dark"
            >
              Apply Now
            </button>
          )}
        </div>
      </section>
      </>
      )}

      {showSuccess ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-dark/50 px-4"
          role="presentation"
          onClick={() => setShowSuccess(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="application-success-title"
            className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-green-light text-xl text-brand-green">
              ✓
            </div>
            <h2 id="application-success-title" className="mt-4 text-xl font-bold text-brand-dark">
              Application submitted
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-brand-gray">
              Thanks for applying for {job.title}. We have received your application.
            </p>
            <button
              ref={closeRef}
              type="button"
              onClick={() => setShowSuccess(false)}
              className="mt-6 inline-flex items-center justify-center rounded-full bg-brand-green px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-green-dark"
            >
              Close
            </button>
          </div>
        </div>
      ) : null}
    </main>
  );
}
