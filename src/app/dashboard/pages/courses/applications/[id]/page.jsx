"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  BookOpen,
  Briefcase,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Eye,
  FileText,
  GraduationCap,
  Home,
  Loader2,
  Mail,
  MapPin,
  Phone,
  User,
  X,
} from "lucide-react";
import {
  useDeleteCourseApplicationMutation,
  useGetCourseApplicationsQuery,
  useUpdateCourseApplicationStatusMutation,
} from "@/store/api/technazApi";

const STATUSES = ["Pending", "Reviewed", "Shortlisted", "Rejected"];

const STATUS_ICONS = {
  Pending: Clock,
  Reviewed: Eye,
  Shortlisted: Check,
  Rejected: X,
};

function formatDate(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function DetailItem({ icon: Icon, label, value, wide = false }) {
  return (
    <div className={`flex min-w-0 items-start gap-3 px-5 py-4 sm:px-6 ${wide ? "sm:col-span-2" : ""}`}>
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-green-light text-brand-green">
        <Icon size={15} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-gray">
          {label}
        </p>
        <p className="mt-1 whitespace-pre-wrap text-sm text-brand-dark">{value || "—"}</p>
      </div>
    </div>
  );
}

export default function CourseApplicationDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const id = typeof params?.id === "string" ? params.id : "";
  const { data, isLoading, isError, refetch } = useGetCourseApplicationsQuery();
  const [updateStatus, { isLoading: updating }] = useUpdateCourseApplicationStatusMutation();
  const [deleteApplication, { isLoading: deleting }] = useDeleteCourseApplicationMutation();
  const [draftStatus, setDraftStatus] = useState("");
  const [statusOpen, setStatusOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [message, setMessage] = useState(null);
  const statusRef = useRef(null);

  const application = (data?.applications || []).find((item) => item.id === id);
  const StatusIcon = STATUS_ICONS[draftStatus] || Clock;

  useEffect(() => {
    if (application?.status) setDraftStatus(application.status);
  }, [application?.id, application?.status]);

  useEffect(() => {
    if (!statusOpen) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setStatusOpen(false);
    };
    const onPointer = (event) => {
      if (!statusRef.current?.contains(event.target)) setStatusOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onPointer);
    };
  }, [statusOpen]);

  useEffect(() => {
    if (!confirmDelete) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setConfirmDelete(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirmDelete]);

  const handleUpdateStatus = async () => {
    if (!application || !draftStatus || draftStatus === application.status) return;
    setMessage(null);
    try {
      await updateStatus({ id: application.id, status: draftStatus }).unwrap();
      setMessage({ type: "success", text: "Status updated." });
    } catch (err) {
      setMessage({
        type: "error",
        text: err.data?.error || "Could not update status.",
      });
    }
  };

  const handleDelete = async () => {
    if (!application) return;
    setMessage(null);
    try {
      await deleteApplication(application.id).unwrap();
      router.replace("/dashboard/pages/courses/applications");
    } catch (err) {
      setConfirmDelete(false);
      setMessage({
        type: "error",
        text: err.data?.error || "Delete failed.",
      });
    }
  };

  const openCv = async () => {
    if (!application) return;
    const storedUrl = String(application.cvUrl || "").trim();
    if (!/^https?:\/\//i.test(storedUrl)) {
      setMessage({ type: "error", text: "CV file is missing for this application." });
      return;
    }

    const tab = window.open("about:blank", "_blank");
    if (!tab) {
      setMessage({ type: "error", text: "The CV file could not be opened." });
      return;
    }

    try {
      const response = await fetch(`/api/courses/applications/${application.id}/cv`);
      if (!response.ok) {
        tab.close();
        const body = await response.json().catch(() => ({}));
        setMessage({
          type: "error",
          text: body.error || "The CV file could not be opened.",
        });
        return;
      }

      const blob = await response.blob();
      if (!blob.size) {
        tab.close();
        setMessage({ type: "error", text: "The CV file could not be opened." });
        return;
      }

      tab.location.href = URL.createObjectURL(
        new Blob([blob], { type: "application/pdf" })
      );
    } catch {
      tab.close();
      setMessage({ type: "error", text: "The CV file could not be opened." });
    }
  };

  if (isLoading) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-brand-green" size={28} />
      </section>
    );
  }

  if (isError) {
    return (
      <section className="relative px-6 py-10 lg:px-10">
        <p className="text-sm text-red-600">Could not load this application.</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 rounded-full bg-brand-green px-5 py-2 text-sm font-semibold text-white hover:bg-brand-green-dark"
        >
          Try again
        </button>
      </section>
    );
  }

  if (!application) {
    return (
      <section className="relative px-6 py-10 lg:px-10">
        <p className="text-sm text-red-600">Application not found.</p>
        <Link
          href="/dashboard/pages/courses/applications"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-gray hover:text-brand-green"
        >
          Applications
        </Link>
      </section>
    );
  }

  const statusUnchanged = draftStatus === application.status;

  return (
    <section className="relative px-6 py-10 lg:px-10">
      <div className="flex items-center gap-2 text-sm text-brand-gray">
        <Link href="/dashboard" className="hover:text-brand-green" aria-label="Dashboard">
          <Home size={16} />
        </Link>
        <ChevronRight size={14} aria-hidden="true" />
        <Link
          href="/dashboard/pages/courses/applications"
          className="font-medium text-brand-green hover:text-brand-green-dark"
        >
          Applications
        </Link>
      </div>

      <h1 className="mt-4 text-2xl font-bold text-brand-dark md:text-3xl">
        Application Details
      </h1>
      <p className="mt-2 text-sm text-brand-gray">
        View the complete application information below.
      </p>

      <div className="mt-6 overflow-hidden rounded-2xl border border-brand-border bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-brand-green-light/70 px-5 py-5 sm:px-6">
          <div className="flex min-w-0 items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-brand-green shadow-sm">
              <User size={22} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-lg font-bold text-brand-dark sm:text-xl">
                {application.fullName}
              </h2>
              <p className="mt-0.5 text-sm text-brand-gray">
                {application.courseTitle} · Applied {formatDate(application.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div ref={statusRef} className="relative">
              <button
                type="button"
                onClick={() => setStatusOpen((open) => !open)}
                className="inline-flex min-w-[9.5rem] items-center justify-between gap-2 rounded-full border border-brand-green bg-white px-3 py-1.5 text-sm font-semibold text-brand-green"
                aria-haspopup="listbox"
                aria-expanded={statusOpen}
              >
                <span className="inline-flex items-center gap-1.5">
                  <StatusIcon size={14} aria-hidden="true" />
                  {draftStatus || application.status}
                </span>
                <ChevronDown size={14} aria-hidden="true" />
              </button>
              {statusOpen ? (
                <ul
                  role="listbox"
                  className="absolute right-0 z-20 mt-2 w-44 overflow-hidden rounded-xl border border-brand-border bg-white py-1 shadow-lg"
                >
                  {STATUSES.map((status) => {
                    const Icon = STATUS_ICONS[status];
                    const selected = status === draftStatus;
                    return (
                      <li key={status}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={selected}
                          onClick={() => {
                            setDraftStatus(status);
                            setStatusOpen(false);
                          }}
                          className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm ${
                            selected
                              ? "bg-brand-green-light font-semibold text-brand-green-dark"
                              : "text-brand-dark hover:bg-brand-green-light/50"
                          }`}
                        >
                          <Icon size={14} aria-hidden="true" />
                          {status}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              disabled={deleting}
              className="rounded-full border border-red-200 bg-white px-4 py-1.5 text-sm font-semibold text-red-500 hover:bg-red-50 disabled:opacity-50"
            >
              Delete
            </button>
          </div>
        </div>

        <div className="divide-y divide-brand-border/70">
          <div className="grid sm:grid-cols-2 sm:divide-x sm:divide-brand-border/70">
            <DetailItem icon={Mail} label="Email" value={application.email} />
            <DetailItem icon={Phone} label="Phone" value={application.phone} />
          </div>
          <div className="grid sm:grid-cols-2 sm:divide-x sm:divide-brand-border/70">
            <DetailItem icon={MapPin} label="City" value={application.city} />
            <DetailItem
              icon={Calendar}
              label="Age"
              value={application.age == null ? "" : String(application.age)}
            />
          </div>
          <div className="grid sm:grid-cols-2 sm:divide-x sm:divide-brand-border/70">
            <DetailItem icon={GraduationCap} label="Education" value={application.education} />
            <DetailItem icon={BookOpen} label="Course" value={application.courseTitle} />
          </div>
          <div className="grid sm:grid-cols-2 sm:divide-x sm:divide-brand-border/70">
            <DetailItem icon={Briefcase} label="Experience" value={application.experience} />
          </div>
          <DetailItem
            icon={FileText}
            label="Course joining reason"
            value={application.coverLetter}
            wide
          />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-brand-border px-5 py-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            {application.cvUrl ? (
              <button
                type="button"
                onClick={openCv}
                className="rounded-full border border-brand-border px-5 py-2 text-sm font-semibold text-brand-dark hover:border-brand-green hover:text-brand-green"
              >
                Open CV
              </button>
            ) : null}
            <button
              type="button"
              onClick={handleUpdateStatus}
              disabled={updating || statusUnchanged}
              className="rounded-full bg-brand-green px-5 py-2 text-sm font-semibold text-white hover:bg-brand-green-dark disabled:opacity-50"
            >
              {updating ? "Updating..." : "Update Status"}
            </button>
          </div>
        </div>
      </div>

      {message ? (
        <p
          className={`mt-4 text-sm font-medium ${
            message.type === "error" ? "text-red-600" : "text-brand-green-dark"
          }`}
        >
          {message.text}
        </p>
      ) : null}

      {confirmDelete ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-dark/40 p-4"
          onClick={() => setConfirmDelete(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-application-detail-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <h2
              id="delete-application-detail-title"
              className="text-xl font-bold text-brand-dark"
            >
              Delete application?
            </h2>
            <p className="mt-2 text-sm text-brand-gray">{application.fullName}</p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-full border border-brand-border px-5 py-2.5 text-sm font-semibold text-brand-dark hover:border-brand-green hover:text-brand-green"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
