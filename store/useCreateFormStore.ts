"use client";

import { create } from "zustand";
import type { QuestionTypeRow } from "@/lib/types";

const DEFAULT_TYPES: QuestionTypeRow[] = [
  { type: "Multiple Choice", numQuestions: 5, marksPerQuestion: 1 },
  { type: "Short Questions", numQuestions: 10, marksPerQuestion: 2 },
  { type: "Diagram/Graph-Based", numQuestions: 5, marksPerQuestion: 4 },
  { type: "Numerical Problems", numQuestions: 5, marksPerQuestion: 4 },
];

type State = {
  dueDate: string;
  questionTypes: QuestionTypeRow[];
  additionalInstructions: string;
  file: File | null;
  fileName: string | null;
  errors: Record<string, string>;
  setDueDate: (v: string) => void;
  setAdditionalInstructions: (v: string) => void;
  setFile: (f: File | null) => void;
  addQuestionType: () => void;
  removeQuestionType: (index: number) => void;
  updateQuestionType: (
    index: number,
    field: keyof QuestionTypeRow,
    value: string | number
  ) => void;
  validate: () => boolean;
  reset: () => void;
  totals: () => { questions: number; marks: number };
};

export const useCreateFormStore = create<State>((set, get) => ({
  dueDate: "",
  questionTypes: DEFAULT_TYPES,
  additionalInstructions: "",
  file: null,
  fileName: null,
  errors: {},

  setDueDate: (v) => set({ dueDate: v, errors: {} }),
  setAdditionalInstructions: (v) => set({ additionalInstructions: v }),

  setFile: (f) =>
    set({
      file: f,
      fileName: f?.name ?? null,
    }),

  addQuestionType: () =>
    set((s) => ({
      questionTypes: [
        ...s.questionTypes,
        { type: "Long Answer", numQuestions: 1, marksPerQuestion: 5 },
      ],
    })),

  removeQuestionType: (index) =>
    set((s) => ({
      questionTypes: s.questionTypes.filter((_, i) => i !== index),
    })),

  updateQuestionType: (index, field, value) =>
    set((s) => ({
      questionTypes: s.questionTypes.map((row, i) =>
        i === index ? { ...row, [field]: value } : row
      ),
    })),

  totals: () => {
    const { questionTypes } = get();
    return {
      questions: questionTypes.reduce((s, q) => s + q.numQuestions, 0),
      marks: questionTypes.reduce(
        (s, q) => s + q.numQuestions * q.marksPerQuestion,
        0
      ),
    };
  },

  validate: () => {
    const errors: Record<string, string> = {};
    const { dueDate, questionTypes } = get();
    if (!dueDate.trim()) errors.dueDate = "Due date is required";
    if (questionTypes.length === 0) {
      errors.questionTypes = "Add at least one question type";
    }
    questionTypes.forEach((q, i) => {
      if (!q.type.trim()) errors[`type-${i}`] = "Type required";
      if (q.numQuestions < 1) errors[`num-${i}`] = "Must be at least 1";
      if (q.marksPerQuestion < 1) errors[`marks-${i}`] = "Must be at least 1";
    });
    set({ errors });
    return Object.keys(errors).length === 0;
  },

  reset: () =>
    set({
      dueDate: "",
      questionTypes: DEFAULT_TYPES,
      additionalInstructions: "",
      file: null,
      fileName: null,
      errors: {},
    }),
}));
