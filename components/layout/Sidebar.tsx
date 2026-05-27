"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useAssignmentStore } from "@/store/useAssignmentStore";
import {
  BookOpen,
  Clock,
  Grid2x2,
  Settings,
  Sparkles,
  Users,
  FileText,
} from "lucide-react";

const nav = [
  { href: "/", label: "Home", icon: Grid2x2 },
  { href: "/groups", label: "My Groups", icon: Users },
  { href: "/assignments", label: "Assignments", icon: FileText, badge: true },
  { href: "/toolkit", label: "AI Teacher's Toolkit", icon: BookOpen },
  { href: "/library", label: "My Library", icon: Clock },
];

export function Sidebar() {
  const pathname = usePathname();
  const { assignments, fetchAll } = useAssignmentStore();
  const assignmentCount = assignments.filter(
    (a) => a.status === "completed"
  ).length;

  useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  return (
    <aside className="flex h-screen w-[240px] shrink-0 flex-col border-r border-border bg-sidebar px-4 py-5">
      <Link href="/" className="mb-6 flex items-center gap-2 px-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-orange-400 via-rose-400 to-blue-500 text-sm font-bold text-white shadow">
          V
        </div>
        <span className="text-lg font-bold tracking-tight">VedaAI</span>
      </Link>

      <Link
        href="/assignments/create"
        className="btn-primary mb-6 w-full text-center"
      >
        <Sparkles className="h-4 w-4" />
        Create Assignment
      </Link>

      <nav className="flex flex-1 flex-col gap-1">
        {nav.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-highlight text-foreground"
                  : "text-muted hover:bg-highlight/80 hover:text-foreground"
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4" />
                {item.label}
              </span>
              {item.badge && assignmentCount > 0 && (
                <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-white">
                  {assignmentCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-2">
        <Link
          href="/settings"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted hover:bg-highlight"
        >
          <Settings className="h-4 w-4" />
          Settings
        </Link>
        <div className="card flex items-center gap-3 p-3">
          <div className="h-10 w-10 overflow-hidden rounded-full bg-gray-200">
            <img
              src="https://api.dicebear.com/7.x/avataaars/svg?seed=school"
              alt=""
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">Delhi Public School</p>
            <p className="truncate text-xs text-muted">Bokaro Steel City</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
