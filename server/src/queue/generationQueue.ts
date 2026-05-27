import { Queue } from "bullmq";
import { redisConnection } from "./connection.js";

export type GenerationJobData = {
  assignmentId: string;
  regenerate?: boolean;
};

export const GENERATION_QUEUE = "generation";

export const generationQueue = new Queue<GenerationJobData>(
  GENERATION_QUEUE,
  { connection: redisConnection }
);
