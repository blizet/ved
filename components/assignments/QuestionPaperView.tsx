"use client";

import type { GeneratedPaper, Difficulty } from "@/lib/types";

function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  const label =
    difficulty === "easy"
      ? "Easy"
      : difficulty === "medium"
        ? "Moderate"
        : "Challenging";
  const cls =
    difficulty === "easy"
      ? "badge-easy"
      : difficulty === "medium"
        ? "badge-medium"
        : "badge-hard";
  return <span className={cls}>{label}</span>;
}

type Props = {
  paper: GeneratedPaper;
  studentName: string;
  rollNumber: string;
  section: string;
  onStudentName: (v: string) => void;
  onRollNumber: (v: string) => void;
  onSection: (v: string) => void;
};

export function QuestionPaperView({
  paper,
  studentName,
  rollNumber,
  section,
  onStudentName,
  onRollNumber,
  onSection,
}: Props) {
  return (
    <div className="mx-auto max-w-3xl rounded-2xl bg-white p-8 shadow-lg print:shadow-none">
      <div className="mb-6 text-center">
        <h2 className="text-base font-semibold">{paper.schoolName}</h2>
        <p className="text-sm">Subject: {paper.subject}</p>
        <p className="text-sm">Class: {paper.className}</p>
      </div>

      <div className="mb-4 flex justify-between text-xs">
        <span>Time Allowed: {paper.timeAllowed}</span>
        <span>Maximum Marks: {paper.maximumMarks}</span>
      </div>
      <p className="mb-6 text-center text-xs italic text-muted">
        {paper.generalInstruction}
      </p>

      <div className="mb-8 space-y-4 text-sm">
        <label className="flex items-center gap-2">
          Name:
          <input
            value={studentName}
            onChange={(e) => onStudentName(e.target.value)}
            className="flex-1 border-b border-gray-400 bg-transparent outline-none"
          />
        </label>
        <label className="flex items-center gap-2">
          Roll Number:
          <input
            value={rollNumber}
            onChange={(e) => onRollNumber(e.target.value)}
            className="flex-1 border-b border-gray-400 bg-transparent outline-none"
          />
        </label>
        <label className="flex items-center gap-2">
          Section:
          <input
            value={section}
            onChange={(e) => onSection(e.target.value)}
            className="flex-1 border-b border-gray-400 bg-transparent outline-none"
          />
        </label>
      </div>

      {paper.sections.map((sec) => (
        <section key={sec.id} className="mb-8">
          <h3 className="mb-1 font-semibold">{sec.title}</h3>
          <p className="mb-4 text-xs text-muted">{sec.instruction}</p>
          <ol className="space-y-4">
            {sec.questions.map((q) => (
              <li key={q.number} className="text-sm leading-relaxed">
                <span className="font-medium">{q.number}. </span>
                <DifficultyBadge difficulty={q.difficulty} />
                <span className="mx-1" />
                {q.text}
                <span className="ml-1 text-muted">[{q.marks} Marks]</span>
              </li>
            ))}
          </ol>
        </section>
      ))}

      <p className="mt-8 text-center text-xs text-muted">
        — End of Question Paper —
      </p>

      {paper.answerKey && paper.answerKey.length > 0 && (
        <section className="mt-10 border-t border-border pt-8">
          <h3 className="mb-4 font-semibold">Answer Key</h3>
          <ol className="space-y-3 text-sm">
            {paper.answerKey.map((a) => (
              <li key={a.number}>
                <span className="font-medium">{a.number}. </span>
                {a.answer}
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
