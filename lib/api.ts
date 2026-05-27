import type { Assignment } from "./types";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export async function fetchAssignments(): Promise<Assignment[]> {
  const res = await fetch(`${API_BASE}/api/assignments`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to load assignments");
  return res.json();
}

export async function fetchAssignment(id: string): Promise<Assignment> {
  const res = await fetch(`${API_BASE}/api/assignments/${id}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Assignment not found");
  return res.json();
}

export type CreateAssignmentPayload = {
  dueDate: string;
  questionTypes: {
    type: string;
    numQuestions: number;
    marksPerQuestion: number;
  }[];
  additionalInstructions?: string;
  file?: File | null;
};

export async function createAssignment(
  payload: CreateAssignmentPayload
): Promise<{ _id: string; status: string; jobId: string }> {
  const form = new FormData();
  form.append("data", JSON.stringify({
    dueDate: payload.dueDate,
    questionTypes: payload.questionTypes,
    additionalInstructions: payload.additionalInstructions,
  }));
  if (payload.file) form.append("file", payload.file);

  const res = await fetch(`${API_BASE}/api/assignments`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error ?? "Failed to create assignment");
  }
  return res.json();
}

export async function deleteAssignment(id: string) {
  const res = await fetch(`${API_BASE}/api/assignments/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete");
}

export async function regenerateAssignment(id: string) {
  const res = await fetch(`${API_BASE}/api/assignments/${id}/regenerate`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Failed to regenerate");
  return res.json();
}

export function pdfDownloadUrl(id: string) {
  return `${API_BASE}/api/assignments/${id}/pdf`;
}
