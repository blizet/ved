import { Router } from "express";
import multer from "multer";
import { z } from "zod";
import { AssignmentModel } from "../models/Assignment.js";
import { generationQueue } from "../queue/generationQueue.js";
import { buildQuestionPaperPdf } from "../services/pdfService.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [
      "application/pdf",
      "text/plain",
      "image/jpeg",
      "image/png",
    ];
    if (allowed.includes(file.mimetype) || file.mimetype.startsWith("text/")) {
      cb(null, true);
    } else {
      cb(new Error("Unsupported file type"));
    }
  },
});

const questionTypeSchema = z.object({
  type: z.string().min(1),
  numQuestions: z.number().int().positive(),
  marksPerQuestion: z.number().int().positive(),
});

const createSchema = z.object({
  dueDate: z.string().min(1),
  questionTypes: z.array(questionTypeSchema).min(1),
  additionalInstructions: z.string().optional(),
});

function formatDate(d: Date) {
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
}

export const assignmentsRouter = Router();

assignmentsRouter.get("/", async (_req, res) => {
  const items = await AssignmentModel.find()
    .sort({ createdAt: -1 })
    .lean();
  res.json(
    items.map((a) => ({
      _id: a._id.toString(),
      title: a.title,
      dueDate: a.dueDate,
      assignedOn: a.assignedOn,
      questionTypes: a.questionTypes,
      totalQuestions: a.totalQuestions,
      totalMarks: a.totalMarks,
      additionalInstructions: a.additionalInstructions,
      uploadedFileName: a.uploadedFileName,
      status: a.status,
      jobId: a.jobId,
      generatedPaper: a.generatedPaper,
      errorMessage: a.errorMessage,
      createdAt: a.createdAt,
      updatedAt: a.updatedAt,
    }))
  );
});

assignmentsRouter.get("/:id", async (req, res) => {
  const a = await AssignmentModel.findById(req.params.id).lean();
  if (!a) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json({ ...a, _id: a._id.toString() });
});

assignmentsRouter.post("/", upload.single("file"), async (req, res) => {
  try {
    const body = createSchema.parse(
      JSON.parse(String(req.body.data ?? "{}"))
    );
    const totalQuestions = body.questionTypes.reduce(
      (s, q) => s + q.numQuestions,
      0
    );
    const totalMarks = body.questionTypes.reduce(
      (s, q) => s + q.numQuestions * q.marksPerQuestion,
      0
    );

    const now = new Date();
    const assignment = await AssignmentModel.create({
      title: "Generating...",
      dueDate: body.dueDate,
      assignedOn: formatDate(now),
      questionTypes: body.questionTypes,
      totalQuestions,
      totalMarks,
      additionalInstructions: body.additionalInstructions,
      uploadedFileName: req.file?.originalname,
      status: "queued",
    });

    const job = await generationQueue.add("generate", {
      assignmentId: assignment._id.toString(),
    });

    await AssignmentModel.findByIdAndUpdate(assignment._id, {
      jobId: job.id,
    });

    res.status(201).json({
      _id: assignment._id.toString(),
      status: "queued",
      jobId: job.id,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Invalid request";
    res.status(400).json({ error: message });
  }
});

assignmentsRouter.post("/:id/regenerate", async (req, res) => {
  const assignment = await AssignmentModel.findById(req.params.id);
  if (!assignment) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  await AssignmentModel.findByIdAndUpdate(req.params.id, {
    status: "queued",
    generatedPaper: undefined,
    errorMessage: undefined,
  });

  const job = await generationQueue.add("generate", {
    assignmentId: assignment._id.toString(),
    regenerate: true,
  });

  res.json({ jobId: job.id, status: "queued" });
});

assignmentsRouter.get("/:id/pdf", async (req, res) => {
  const assignment = await AssignmentModel.findById(req.params.id).lean();
  if (!assignment?.generatedPaper) {
    res.status(404).json({ error: "Paper not ready" });
    return;
  }
  const buffer = await buildQuestionPaperPdf(assignment.generatedPaper);
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${assignment.title.replace(/\s+/g, "-")}.pdf"`
  );
  res.send(buffer);
});

assignmentsRouter.delete("/:id", async (req, res) => {
  const result = await AssignmentModel.findByIdAndDelete(req.params.id);
  if (!result) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json({ ok: true });
});
