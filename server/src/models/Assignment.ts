import mongoose, { Schema, type InferSchemaType } from "mongoose";
import type { AssignmentStatus, GeneratedPaper, QuestionTypeRow } from "../types.js";

const questionTypeSchema = new Schema<QuestionTypeRow>(
  {
    type: { type: String, required: true },
    numQuestions: { type: Number, required: true, min: 1 },
    marksPerQuestion: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const assignmentSchema = new Schema(
  {
    title: { type: String, required: true },
    dueDate: { type: String, required: true },
    assignedOn: { type: String, required: true },
    questionTypes: { type: [questionTypeSchema], required: true },
    totalQuestions: { type: Number, required: true },
    totalMarks: { type: Number, required: true },
    additionalInstructions: { type: String },
    uploadedFileName: { type: String },
    status: {
      type: String,
      enum: ["draft", "queued", "processing", "completed", "failed"],
      default: "queued",
    },
    jobId: { type: String },
    generatedPaper: { type: Schema.Types.Mixed },
    errorMessage: { type: String },
  },
  { timestamps: true }
);

export type AssignmentDocument = InferSchemaType<typeof assignmentSchema> & {
  _id: mongoose.Types.ObjectId;
  generatedPaper?: GeneratedPaper;
};

export const AssignmentModel = mongoose.model("Assignment", assignmentSchema);
