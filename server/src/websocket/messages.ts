import type { AssignmentStatus } from "../types.js";

export type WsMessage =
  | { type: "job:progress"; assignmentId: string; progress: number; status: AssignmentStatus }
  | { type: "job:complete"; assignmentId: string; status: "completed" }
  | { type: "job:failed"; assignmentId: string; error: string };
