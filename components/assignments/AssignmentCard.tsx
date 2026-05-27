"use client";

import { useState } from "react";
import Link from "next/link";
import { MoreVertical } from "lucide-react";
import type { Assignment } from "@/lib/types";
import { useAssignmentStore } from "@/store/useAssignmentStore";

type Props = { assignment: Assignment };

export function AssignmentCard({ assignment }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const remove = useAssignmentStore((s) => s.remove);

  return (
    <div className="card relative p-5 transition hover:shadow-md">
      <Link
        href={`/assignments/${assignment._id}`}
        className="absolute inset-0 z-0 rounded-2xl"
        aria-label={`View ${assignment.title}`}
      />
      <div className="relative z-10 mb-8 flex items-start justify-between gap-2">
        <h3 className="font-semibold leading-snug">{assignment.title}</h3>
        <div className="relative">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setMenuOpen((o) => !o);
            }}
            className="rounded-lg p-1 hover:bg-gray-100"
            aria-label="Options"
          >
            <MoreVertical className="h-4 w-4 text-muted" />
          </button>
          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setMenuOpen(false)}
              />
              <div className="absolute right-0 z-20 mt-1 w-40 rounded-xl border border-border bg-white py-1 shadow-lg">
                <Link
                  href={`/assignments/${assignment._id}`}
                  className="relative z-20 block px-4 py-2 text-sm hover:bg-gray-50"
                  onClick={() => setMenuOpen(false)}
                >
                  View Assignment
                </Link>
                <button
                  type="button"
                  className="relative z-20 w-full px-4 py-2 text-left text-sm text-danger hover:bg-red-50"
                  onClick={async (e) => {
                    e.stopPropagation();
                    await remove(assignment._id);
                    setMenuOpen(false);
                  }}
                >
                  Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>
      <div className="flex justify-between text-xs text-muted">
        <span>Assigned on: {assignment.assignedOn}</span>
        <span>Due: {assignment.dueDate}</span>
      </div>
      {assignment.status === "processing" && (
        <p className="mt-2 text-xs text-accent">Generating question paper…</p>
      )}
    </div>
  );
}
