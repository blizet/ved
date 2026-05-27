"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Plus, Search, SlidersHorizontal } from "lucide-react";
import { useAssignmentStore } from "@/store/useAssignmentStore";
import { AssignmentCard } from "@/components/assignments/AssignmentCard";
import { EmptyState } from "@/components/assignments/EmptyState";

export default function AssignmentsPage() {
  const { assignments, loading, error, fetchAll } = useAssignmentStore();

  useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  if (error && !loading && assignments.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-8 py-16 text-center">
        <p className="mb-2 font-medium">Could not connect to API</p>
        <p className="mb-4 text-sm text-muted">{error}</p>
        <p className="text-xs text-muted">
          Start MongoDB & Redis (docker compose up -d), then run{" "}
          <code className="rounded bg-gray-100 px-1">npm run dev:server</code>
        </p>
      </div>
    );
  }

  if (!loading && assignments.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="relative flex min-h-full flex-col px-8 py-8">
      <div className="mb-2 flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-emerald-500" />
        <h1 className="text-2xl font-semibold">Assignments</h1>
      </div>
      <p className="mb-6 text-sm text-muted">
        Manage and create assignments for your classes.
      </p>

      <div className="mb-8 flex items-center gap-4 rounded-2xl border border-border bg-white px-4 py-3">
        <span className="flex items-center gap-2 text-sm text-muted">
          <SlidersHorizontal className="h-4 w-4" />
          Filter By
        </span>
        <div className="ml-auto flex flex-1 max-w-md items-center gap-2 rounded-xl bg-[#f9fafb] px-4 py-2">
          <Search className="h-4 w-4 text-muted" />
          <input
            type="search"
            placeholder="Search Assignment"
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-muted">Loading assignments…</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {assignments.map((a) =>
            a.status === "completed" ? (
              <AssignmentCard key={a._id} assignment={a} />
            ) : (
              <Link
                key={a._id}
                href={`/assignments/${a._id}`}
                className="card flex flex-col justify-center p-5 hover:shadow-md"
              >
                <h3 className="font-semibold">{a.title}</h3>
                <p className="mt-2 text-xs text-accent capitalize">
                  {a.status}…
                </p>
              </Link>
            )
          )}
        </div>
      )}

      <div className="pointer-events-none fixed bottom-8 left-1/2 z-10 -translate-x-1/2 pl-[240px]">
        <Link
          href="/assignments/create"
          className="btn-primary-lg pointer-events-auto shadow-lg"
        >
          <Plus className="h-4 w-4" />
          Create Assignment
        </Link>
      </div>
    </div>
  );
}
