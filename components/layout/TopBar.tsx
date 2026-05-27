"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bell, ChevronDown, LayoutGrid } from "lucide-react";

type Props = {
  title?: string;
  showBack?: boolean;
};

export function TopBar({ title = "Assignment", showBack = true }: Props) {
  const router = useRouter();

  return (
    <header className="flex h-14 items-center justify-between border-b border-border bg-white px-6">
      <div className="flex items-center gap-3">
        {showBack && (
          <button
            type="button"
            onClick={() => router.back()}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border hover:bg-gray-50"
            aria-label="Go back"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
        )}
        <LayoutGrid className="h-4 w-4 text-muted" />
        <span className="text-sm font-medium text-muted">{title}</span>
      </div>
      <div className="flex items-center gap-4">
        <button
          type="button"
          className="relative flex h-9 w-9 items-center justify-center rounded-lg hover:bg-gray-50"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
        </button>
        <button
          type="button"
          className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 hover:bg-gray-50"
        >
          <img
            src="https://api.dicebear.com/7.x/avataaars/svg?seed=john"
            alt=""
            className="h-8 w-8 rounded-full bg-gray-100"
          />
          <span className="text-sm font-medium">John Doe</span>
          <ChevronDown className="h-4 w-4 text-muted" />
        </button>
      </div>
    </header>
  );
}
