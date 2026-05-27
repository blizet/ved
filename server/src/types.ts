export type Difficulty = "easy" | "medium" | "hard";

export type QuestionTypeRow = {
  type: string;
  numQuestions: number;
  marksPerQuestion: number;
};

export type Question = {
  number: number;
  text: string;
  difficulty: Difficulty;
  marks: number;
};

export type QuestionSection = {
  id: string;
  title: string;
  instruction: string;
  questions: Question[];
};

export type GeneratedPaper = {
  schoolName: string;
  subject: string;
  className: string;
  timeAllowed: string;
  maximumMarks: number;
  generalInstruction: string;
  sections: QuestionSection[];
  answerKey?: { number: number; answer: string }[];
};

export type AssignmentStatus =
  | "draft"
  | "queued"
  | "processing"
  | "completed"
  | "failed";
