"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, X } from "lucide-react";
import {
  useDeleteCareerApplicationMutation,
  useGetCareerApplicationsQuery,
  useUpdateCareerApplicationStatusMutation,
} from "@/store/api/technazApi";

const STATUSES = ["Pending", "Reviewed", "Shortlisted", "Rejected"];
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

function formatDate(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function statusClass(status) {
  if (status === "Shortlisted") {
    return "border-transparent bg-brand-green-light text-brand-green-dark";
  }
  if (status === "Rejected") {
    return "border-transparent bg-red-50 text-red-600";
  }
  if (status === "Reviewed") {
    return "border-brand-border bg-white text-brand-dark";
  }
  return "border-transparent bg-gray-100 text-brand-gray";
}

export default function CareerApplicationsPage() {
  const { data, isLoading, isError, refetch } = useGetCareerApplicationsQuery();
  const [updateStatus] = useUpdateCareerApplicationStatusMutation();
  const [deleteApplication] = useDeleteCareerApplicationMutation();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState(null);
  const [viewId, setViewId] = useState(null);
  const [message, setMessage] = useState(null);
  const [applicationToDelete, setApplicationToDelete] = useState(null);

  const applications = data?.applications || [];
  const query = search.trim().toLowerCase();

  const filtered = useMemo(() => {
    return applications.filter((item) => {
      const haystack = `${item.fullName} ${item.email}`.toLowerCase();
      const matchesSearch = !query || haystack.includes(query);
      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [applications, query, statusFilter]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const rangeStart = filtered.length === 0 ? 0 : (currentPage - 1) * pageSize;
  const pageItems = filtered.slice(rangeStart, rangeStart + pageSize);
  const rangeEnd = rangeStart + pageItems.length;
  const viewed = applications.find((item) => item.id === viewId) || null;

  useEffect(() => {
    if (!viewed) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setViewId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewed]);

  const openCv = async (item) => {
    const storedUrl = String(item?.cvUrl || "").trim();
    if (!/^https?:\/\//i.test(storedUrl)) {
      setMessage({
        type: "error",
        text: "CV file is missing for this application.",
      });
      return;
    }

    const tab = window.open("about:blank", "_blank");
    if (!tab) {
      setMessage({
        type: "error",
        text: "The CV file could not be opened.",
      });
      return;
    }

    try {
      const response = await fetch(`/api/career/applications/${item.id}/cv`);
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
        setMessage({
          type: "error",
          text: "The CV file could not be opened.",
        });
        return;
      }

      tab.location.href = URL.createObjectURL(
        new Blob([blob], { type: "application/pdf" })
      );
    } catch {
      tab.close();
      setMessage({
        type: "error",
        text: "The CV file could not be opened.",
      });
    }
  };

  useEffect(() => {
    if (!applicationToDelete) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setApplicationToDelete(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [applicationToDelete]);

  const handleDelete = async () => {
    const item = applicationToDelete;
    if (!item) return;
    setApplicationToDelete(null);
    setBusyId(item.id);
    setMessage(null);
    try {
      await deleteApplication(item.id).unwrap();
      if (viewId === item.id) setViewId(null);
      setMessage({ type: "success", text: "Application deleted." });
      refetch();
    } catch (err) {
      setMessage({
        type: "error",
        text: err.data?.error || "Delete failed.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleStatus = async (item, status) => {
    if (status === item.status) return;
    setBusyId(item.id);
    setMessage(null);
    try {
      await updateStatus({ id: item.id, status }).unwrap();
      setMessage({ type: "success", text: "Status updated." });
    } catch (err) {
      setMessage({
        type: "error",
        text: err.data?.error || "Could not update status.",
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="relative px-6 py-10 lg:px-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-brand-dark md:text-3xl">
          Career <span className="text-brand-green">applications</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-brand-gray">
          Applications submitted from the careers page.
        </p>
      </div>

      {isLoading && (
        <div className="flex min-h-[40vh] items-center justify-center rounded-2xl border border-brand-border bg-white">
          <Loader2 className="animate-spin text-brand-green" size={28} />
        </div>
      )}

      {isError && (
        <div className="rounded-2xl border border-brand-border bg-white p-8 text-center">
          <p className="text-sm text-red-600">Could not load applications.</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 rounded-full bg-brand-green px-5 py-2 text-sm font-semibold text-white hover:bg-brand-green-dark"
          >
            Try again
          </button>
        </div>
      )}

      {!isLoading && !isError && (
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
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value);
                  setPage(1);
                }}
                aria-label="Status"
                className={`${inlineControl} w-full py-1.5 sm:w-40`}
              >
                <option value="all">All statuses</option>
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search..."
              aria-label="Search by candidate name or email"
              className={`${inlineControl} col-start-2 row-start-1 w-full py-1.5 sm:col-start-3`}
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="border-b border-brand-border bg-gray-50/80 text-xs uppercase tracking-wide text-brand-gray">
                <tr>
                  <th className="px-4 py-3 font-semibold">Candidate Name</th>
                  <th className="px-4 py-3 font-semibold">Job Title</th>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">Phone</th>
                  <th className="px-4 py-3 font-semibold">Applied Date</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-brand-border/60 last:border-0"
                  >
                    <td className="px-4 py-3 font-medium text-brand-dark">
                      {item.fullName}
                    </td>
                    <td className="px-4 py-3 text-brand-gray">{item.jobTitle}</td>
                    <td className="px-4 py-3 text-brand-gray">{item.email}</td>
                    <td className="px-4 py-3 text-brand-gray">{item.phone}</td>
                    <td className="px-4 py-3 text-brand-gray">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={item.status}
                        disabled={busyId === item.id}
                        onChange={(event) => handleStatus(item, event.target.value)}
                        aria-label={`Status for ${item.fullName}`}
                        className={`rounded-full border px-2.5 py-1 text-xs font-semibold outline-none disabled:opacity-50 ${statusClass(item.status)}`}
                      >
                        {STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setViewId(item.id)}
                          className="rounded-full border border-brand-border px-3 py-1.5 text-xs font-semibold text-brand-dark hover:border-brand-green hover:text-brand-green"
                        >
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => openCv(item)}
                          className="rounded-full border border-brand-border px-3 py-1.5 text-xs font-semibold text-brand-dark hover:border-brand-green hover:text-brand-green"
                        >
                          Open CV
                        </button>
                        <button
                          type="button"
                          onClick={() => setApplicationToDelete(item)}
                          disabled={busyId === item.id}
                          className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-50 disabled:opacity-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pageItems.length === 0 && (
            <p className="p-8 text-center text-sm text-brand-gray">
              {applications.length === 0
                ? "No applications yet."
                : "No applications match these filters."}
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
      )}

      {applicationToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-dark/40 p-4"
          onClick={() => setApplicationToDelete(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-application-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <h2
              id="delete-application-title"
              className="text-xl font-bold text-brand-dark"
            >
              Delete application?
            </h2>
            <p className="mt-2 text-sm text-brand-gray">
              {applicationToDelete.fullName}
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setApplicationToDelete(null)}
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

      {viewed && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-brand-dark/40 p-4 sm:items-center"
          onClick={() => setViewId(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="application-details-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="application-details-title"
                  className="text-xl font-bold text-brand-dark"
                >
                  {viewed.fullName}
                </h2>
                <p className="mt-1 text-sm text-brand-gray">
                  {viewed.jobTitle} · {formatDate(viewed.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewId(null)}
                className="rounded-md border border-brand-border p-2 text-brand-gray hover:text-brand-green"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>

            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-brand-gray">
                  Email
                </dt>
                <dd className="mt-1 text-sm text-brand-dark">{viewed.email}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-brand-gray">
                  Phone
                </dt>
                <dd className="mt-1 text-sm text-brand-dark">{viewed.phone}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-brand-gray">
                  Education
                </dt>
                <dd className="mt-1 text-sm text-brand-dark">
                  {viewed.education}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-brand-gray">
                  Experience
                </dt>
                <dd className="mt-1 whitespace-pre-wrap text-sm text-brand-dark">
                  {viewed.experience}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold uppercase tracking-wide text-brand-gray">
                  Cover letter
                </dt>
                <dd className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-brand-dark">
                  {viewed.coverLetter}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 text-sm text-brand-gray">
                Status
                <select
                  value={viewed.status}
                  disabled={busyId === viewed.id}
                  onChange={(event) => handleStatus(viewed, event.target.value)}
                  className={`${inlineControl} py-1.5 ${statusClass(viewed.status)}`}
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onClick={() => openCv(viewed)}
                className="rounded-full bg-brand-green px-5 py-2 text-sm font-semibold text-white hover:bg-brand-green-dark"
              >
                Open CV
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
