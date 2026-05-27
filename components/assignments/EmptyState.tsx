"use client";

import Link from "next/link";
import { Plus } from "lucide-react";

export function EmptyState() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-8 py-16">
      <div className="mb-8 flex h-48 w-64 items-center justify-center">
        <svg viewBox="0 0 200 160" className="h-full w-full" aria-hidden>
          <rect x="50" y="30" width="100" height="120" rx="8" fill="#f3f4f6" stroke="#d1d5db" />
          <circle cx="100" cy="75" r="35" fill="none" stroke="#9ca3af" strokeWidth="3" />
          <line x1="75" y1="55" x2="125" y2="95" stroke="#ef4444" strokeWidth="4" />
          <line x1="125" y1="55" x2="75" y2="95" stroke="#ef4444" strokeWidth="4" />
          <path d="M30 50 Q20 30 40 20" fill="none" stroke="#9ca3af" strokeWidth="2" />
          <circle cx="155" cy="40" r="4" fill="#60a5fa" opacity="0.8" />
          <circle cx="165" cy="55" r="3" fill="#60a5fa" opacity="0.6" />
        </svg>
      </div>
      <h2 className="mb-2 text-xl font-semibold">No assignments yet</h2>
      <p className="mb-8 max-w-md text-center text-sm leading-relaxed text-muted">
        Create your first assignment to start collecting and grading student
        submissions. You can set up rubrics, define marking criteria, and let
        AI assist with grading.
      </p>
      <Link href="/assignments/create" className="btn-primary-lg">
        <Plus className="h-4 w-4" />
        Create Your First Assignment
      </Link>
    </div>
  );
}
