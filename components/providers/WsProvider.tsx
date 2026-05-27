"use client";

import { useEffect } from "react";
import { subscribeWs } from "@/lib/websocket";
import { useAssignmentStore } from "@/store/useAssignmentStore";

export function WsProvider({ children }: { children: React.ReactNode }) {
  const { updateFromWs, setJobProgress, fetchOne } = useAssignmentStore();

  useEffect(() => {
    return subscribeWs((msg) => {
      if (msg.type === "job:progress") {
        setJobProgress(msg.assignmentId, msg.progress);
        updateFromWs(msg.assignmentId, { status: msg.status });
      }
      if (msg.type === "job:complete") {
        setJobProgress(msg.assignmentId, 100);
        void fetchOne(msg.assignmentId);
      }
      if (msg.type === "job:failed") {
        updateFromWs(msg.assignmentId, {
          status: "failed",
          errorMessage: msg.error,
        });
      }
    });
  }, [updateFromWs, setJobProgress, fetchOne]);

  return <>{children}</>;
}
