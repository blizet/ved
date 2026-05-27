import "dotenv/config";
import http from "http";
import express from "express";
import cors from "cors";
import { WebSocketServer } from "ws";
import { config } from "./config.js";
import { connectMongo } from "./db/mongodb.js";
import { assignmentsRouter } from "./routes/assignments.js";
import { registerClient } from "./websocket/hub.js";

async function main() {
  await connectMongo();

  const app = express();
  app.use(
    cors({
      origin: config.corsOrigin,
      credentials: true,
    })
  );
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.use("/api/assignments", assignmentsRouter);

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: "/ws" });

  wss.on("connection", (ws) => {
    registerClient(ws);
    ws.send(JSON.stringify({ type: "connected" }));
  });

  server.listen(config.port, () => {
    console.log(`API + WebSocket on http://localhost:${config.port}`);
  });
}

main()
  .then(async () => {
    if (process.env.RUN_WORKER !== "false") {
      await import("./workers/generationWorker.js");
    }
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
