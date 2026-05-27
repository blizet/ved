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

export type Assignment = {
  _id: string;
  title: string;
  dueDate: string;
  assignedOn: string;
  questionTypes: QuestionTypeRow[];
  totalQuestions: number;
  totalMarks: number;
  additionalInstructions?: string;
  uploadedFileName?: string;
  status: AssignmentStatus;
  jobId?: string;
  generatedPaper?: GeneratedPaper;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
};

export type CreateAssignmentInput = {
  dueDate: string;
  questionTypes: QuestionTypeRow[];
  additionalInstructions?: string;
  uploadedFileName?: string;
};

export type WsMessage =
  | { type: "job:progress"; assignmentId: string; progress: number; status: AssignmentStatus }
  | { type: "job:complete"; assignmentId: string; status: "completed" }
  | { type: "job:failed"; assignmentId: string; error: string };
