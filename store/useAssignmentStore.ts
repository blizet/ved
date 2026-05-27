"use client";

import { create } from "zustand";
import type { Assignment } from "@/lib/types";
import {
  createAssignment,
  deleteAssignment,
  fetchAssignment,
  fetchAssignments,
  regenerateAssignment,
} from "@/lib/api";

type State = {
  assignments: Assignment[];
  loading: boolean;
  error: string | null;
  jobProgress: Record<string, number>;
  fetchAll: () => Promise<void>;
  fetchOne: (id: string) => Promise<Assignment | null>;
  create: (payload: Parameters<typeof createAssignment>[0]) => Promise<string>;
  remove: (id: string) => Promise<void>;
  regenerate: (id: string) => Promise<void>;
  updateFromWs: (id: string, patch: Partial<Assignment>) => void;
  setJobProgress: (id: string, progress: number) => void;
};

export const useAssignmentStore = create<State>((set, get) => ({
  assignments: [],
  loading: false,
  error: null,
  jobProgress: {},

  fetchAll: async () => {
    set({ loading: true, error: null });
    try {
      const assignments = await fetchAssignments();
      set({ assignments, loading: false });
    } catch (e) {
      set({
        loading: false,
        error: e instanceof Error ? e.message : "Failed to load",
      });
    }
  },

  fetchOne: async (id) => {
    try {
      const a = await fetchAssignment(id);
      set((s) => ({
        assignments: s.assignments.some((x) => x._id === id)
          ? s.assignments.map((x) => (x._id === id ? a : x))
          : [a, ...s.assignments],
      }));
      return a;
    } catch {
      return null;
    }
  },

  create: async (payload) => {
    const result = await createAssignment(payload);
    await get().fetchAll();
    return result._id;
  },

  remove: async (id) => {
    await deleteAssignment(id);
    set((s) => ({
      assignments: s.assignments.filter((a) => a._id !== id),
    }));
  },

  regenerate: async (id) => {
    await regenerateAssignment(id);
    set((s) => ({
      assignments: s.assignments.map((a) =>
        a._id === id ? { ...a, status: "queued" as const } : a
      ),
      jobProgress: { ...s.jobProgress, [id]: 10 },
    }));
  },

  updateFromWs: (id, patch) => {
    set((s) => ({
      assignments: s.assignments.map((a) =>
        a._id === id ? { ...a, ...patch } : a
      ),
    }));
  },

  setJobProgress: (id, progress) => {
    set((s) => ({
      jobProgress: { ...s.jobProgress, [id]: progress },
    }));
  },
}));
