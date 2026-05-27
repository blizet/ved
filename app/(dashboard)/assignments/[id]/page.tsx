"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Download, RefreshCw, Sparkles } from "lucide-react";
import { useAssignmentStore } from "@/store/useAssignmentStore";
import { QuestionPaperView } from "@/components/assignments/QuestionPaperView";
import { pdfDownloadUrl } from "@/lib/api";

export default function AssignmentOutputPage() {
  const params = useParams();
  const id = params.id as string;
  const { assignments, fetchOne, regenerate, jobProgress } =
    useAssignmentStore();
  const assignment = assignments.find((a) => a._id === id);
  const [studentName, setStudentName] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [section, setSection] = useState("");
  const progress = jobProgress[id] ?? 0;

  useEffect(() => {
    void fetchOne(id);
    const interval = setInterval(() => {
      const a = useAssignmentStore.getState().assignments.find((x) => x._id === id);
      if (a && (a.status === "queued" || a.status === "processing")) {
        void fetchOne(id);
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [id, fetchOne]);

  if (!assignment) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-muted">
        Loading assignment…
      </div>
    );
  }

  if (assignment.status !== "completed" || !assignment.generatedPaper) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-8">
        <div className="h-2 w-64 overflow-hidden rounded-full bg-gray-200">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${Math.max(progress, 15)}%` }}
          />
        </div>
        <p className="text-sm text-muted capitalize">
          {assignment.status === "failed"
            ? assignment.errorMessage ?? "Generation failed"
            : `Generating question paper (${assignment.status})…`}
        </p>
      </div>
    );
  }

  const paper = assignment.generatedPaper;

  return (
    <div className="min-h-full bg-[#2a2a2a] px-6 py-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 rounded-2xl bg-[#1f1f1f] p-6 text-white">
          <div className="mb-4 flex items-start gap-2">
            <Sparkles className="mt-1 h-4 w-4 shrink-0 text-accent" />
            <p className="text-sm leading-relaxed">
              Certainly! Here is your customized question paper for{" "}
              <strong>{paper.subject}</strong> — Class {paper.className}.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={pdfDownloadUrl(id)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-foreground hover:bg-gray-100"
            >
              <Download className="h-4 w-4" />
              Download as PDF
            </a>
            <button
              type="button"
              onClick={() => regenerate(id)}
              className="inline-flex items-center gap-2 rounded-full border border-white/30 px-4 py-2 text-sm text-white hover:bg-white/10"
            >
              <RefreshCw className="h-4 w-4" />
              Regenerate
            </button>
          </div>
        </div>

        <QuestionPaperView
          paper={paper}
          studentName={studentName}
          rollNumber={rollNumber}
          section={section}
          onStudentName={setStudentName}
          onRollNumber={setRollNumber}
          onSection={setSection}
        />
      </div>
    </div>
  );
}
