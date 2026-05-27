import "dotenv/config";
import { Worker } from "bullmq";
import mongoose from "mongoose";
import { config } from "../config.js";
import { AssignmentModel } from "../models/Assignment.js";
import { GENERATION_QUEUE } from "../queue/generationQueue.js";
import { redisConnection } from "../queue/connection.js";
import { generateQuestionPaper } from "../services/aiService.js";
import { broadcast } from "../websocket/hub.js";

async function run() {
  await mongoose.connect(config.mongoUri);

  const worker = new Worker(
    GENERATION_QUEUE,
    async (job) => {
      const { assignmentId } = job.data;
      const assignment = await AssignmentModel.findById(assignmentId);
      if (!assignment) throw new Error("Assignment not found");

      await AssignmentModel.findByIdAndUpdate(assignmentId, {
        status: "processing",
        jobId: job.id,
      });
      broadcast({
        type: "job:progress",
        assignmentId,
        progress: 25,
        status: "processing",
      });

      await job.updateProgress(50);
      broadcast({
        type: "job:progress",
        assignmentId,
        progress: 50,
        status: "processing",
      });

      const paper = await generateQuestionPaper(
        assignment.questionTypes,
        assignment.totalQuestions,
        assignment.totalMarks,
        assignment.additionalInstructions ?? undefined
      );

      const title =
        paper.sections[0]?.title?.replace(/^Section [A-Z] - /, "") ??
        "Generated Assignment";

      await AssignmentModel.findByIdAndUpdate(assignmentId, {
        status: "completed",
        title: `Quiz on ${paper.subject}`,
        generatedPaper: paper,
      });

      broadcast({
        type: "job:complete",
        assignmentId,
        status: "completed",
      });

      return { ok: true };
    },
    { connection: redisConnection, concurrency: 2 }
  );

  worker.on("failed", async (job, err) => {
    if (!job?.data.assignmentId) return;
    await AssignmentModel.findByIdAndUpdate(job.data.assignmentId, {
      status: "failed",
      errorMessage: err.message,
    });
    broadcast({
      type: "job:failed",
      assignmentId: job.data.assignmentId,
      error: err.message,
    });
  });

  console.log("Generation worker running");
}

run().catch(console.error);
