"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  CloudUpload,
  Mic,
  Minus,
  Plus,
  X,
  ChevronDown,
} from "lucide-react";
import { useCreateFormStore } from "@/store/useCreateFormStore";
import { useAssignmentStore } from "@/store/useAssignmentStore";

const QUESTION_TYPE_OPTIONS = [
  "Multiple Choice",
  "Short Questions",
  "Diagram/Graph-Based",
  "Numerical Problems",
  "Long Answer",
  "Case Study",
];

function Stepper({
  value,
  onChange,
  min = 1,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
}) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-border hover:bg-gray-50"
      >
        <Minus className="h-3 w-3" />
      </button>
      <span className="w-8 text-center text-sm font-medium">{value}</span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-border hover:bg-gray-50"
      >
        <Plus className="h-3 w-3" />
      </button>
    </div>
  );
}

export function CreateAssignmentForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const create = useAssignmentStore((s) => s.create);
  const {
    dueDate,
    questionTypes,
    additionalInstructions,
    fileName,
    errors,
    setDueDate,
    setAdditionalInstructions,
    setFile,
    addQuestionType,
    removeQuestionType,
    updateQuestionType,
    validate,
    totals,
  } = useCreateFormStore();

  const { questions, marks } = totals();

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const f = e.dataTransfer.files[0];
      if (f) setFile(f);
    },
    [setFile]
  );

  const onSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      const id = await create({
        dueDate,
        questionTypes,
        additionalInstructions: additionalInstructions || undefined,
        file: useCreateFormStore.getState().file,
      });
      router.push(`/assignments/${id}`);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed to create");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-8 py-8">
      <div className="mb-2 flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-emerald-500" />
        <h1 className="text-2xl font-semibold">Create Assignment</h1>
      </div>
      <p className="mb-4 text-sm text-muted">
        Set up a new assignment for your students
      </p>
      <div className="mb-8 h-1 w-full overflow-hidden rounded-full bg-gray-200">
        <div className="h-full w-1/3 rounded-full bg-primary" />
      </div>

      <div className="card p-8">
        <h2 className="text-lg font-semibold">Assignment Details</h2>
        <p className="mb-6 text-sm text-muted">
          Basic information about your assignment.
        </p>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          className={`mb-6 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 transition ${
            dragOver ? "border-accent bg-orange-50/30" : "border-gray-300"
          }`}
        >
          <CloudUpload className="mb-3 h-10 w-10 text-muted" />
          <p className="text-sm font-medium">
            Choose a file or drag & drop it here
          </p>
          <p className="mb-4 text-xs text-muted">
            PDF, TXT, JPEG, PNG — up to 10MB (optional)
          </p>
          {fileName && (
            <p className="mb-2 text-xs text-accent">{fileName}</p>
          )}
          <label className="btn-outline cursor-pointer">
            Browse Files
            <input
              type="file"
              className="hidden"
              accept=".pdf,.txt,.png,.jpg,.jpeg"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </label>
        </div>

        <div className="mb-6">
          <label className="mb-2 block text-sm font-medium">Due Date *</label>
          <div className="relative">
            <input
              type="text"
              placeholder="DD-MM-YYYY"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="input-field pr-10"
            />
            <Calendar className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          </div>
          {errors.dueDate && (
            <p className="mt-1 text-xs text-danger">{errors.dueDate}</p>
          )}
        </div>

        <div className="mb-4 overflow-x-auto">
          <div className="grid min-w-[600px] grid-cols-[1fr_120px_120px_40px] gap-3 border-b border-border pb-2 text-xs font-medium text-muted">
            <span>Question Type</span>
            <span>No. of Questions</span>
            <span>Marks</span>
            <span />
          </div>
          {questionTypes.map((row, i) => (
            <div
              key={i}
              className="grid min-w-[600px] grid-cols-[1fr_120px_120px_40px] items-center gap-3 border-b border-border/50 py-3"
            >
              <div className="relative">
                <select
                  value={row.type}
                  onChange={(e) =>
                    updateQuestionType(i, "type", e.target.value)
                  }
                  className="input-field appearance-none pr-8"
                >
                  {QUESTION_TYPE_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              </div>
              <Stepper
                value={row.numQuestions}
                onChange={(v) => updateQuestionType(i, "numQuestions", v)}
              />
              <Stepper
                value={row.marksPerQuestion}
                onChange={(v) => updateQuestionType(i, "marksPerQuestion", v)}
              />
              <button
                type="button"
                onClick={() => removeQuestionType(i)}
                className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-gray-100"
                disabled={questionTypes.length <= 1}
              >
                <X className="h-4 w-4 text-muted" />
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addQuestionType}
          className="mb-6 flex items-center gap-2 text-sm font-medium text-foreground hover:underline"
        >
          <Plus className="h-4 w-4" />
          Add Question Type
        </button>

        <div className="mb-6 flex justify-end gap-6 text-sm">
          <span>
            Total Questions: <strong>{questions}</strong>
          </span>
          <span>
            Total Marks: <strong>{marks}</strong>
          </span>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Additional Information (For better output)
          </label>
          <div className="relative">
            <textarea
              rows={4}
              value={additionalInstructions}
              onChange={(e) => setAdditionalInstructions(e.target.value)}
              placeholder="e.g. Generate a question paper for 3 hour exam duration..."
              className="input-field resize-none pr-10"
            />
            <Mic className="absolute bottom-3 right-3 h-4 w-4 text-muted" />
          </div>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between">
        <button
          type="button"
          onClick={() => router.back()}
          className="btn-outline"
        >
          ← Previous
        </button>
        <button
          type="button"
          onClick={onSubmit}
          disabled={submitting}
          className="btn-primary-lg disabled:opacity-60"
        >
          {submitting ? "Generating…" : "Next →"}
        </button>
      </div>
    </div>
  );
}
