"use client";

import type { WsMessage } from "./types";

const WS_BASE =
  process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:4000/ws";

type Listener = (msg: WsMessage) => void;

let socket: WebSocket | null = null;
const listeners = new Set<Listener>();

function connect() {
  if (socket?.readyState === WebSocket.OPEN) return;
  socket = new WebSocket(WS_BASE);
  socket.onmessage = (ev) => {
    try {
      const msg = JSON.parse(ev.data as string) as WsMessage;
      listeners.forEach((fn) => fn(msg));
    } catch {
      /* ignore */
    }
  };
  socket.onclose = () => {
    setTimeout(connect, 3000);
  };
}

export function subscribeWs(listener: Listener) {
  connect();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
