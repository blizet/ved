<p align="center">
  <img src="./public/vedaai-banner.png" alt="VedaAI — AI Assessment & Academic Intelligence System" width="100%" />
</p>

<p align="center">
  <strong>AI Assessment & Academic Intelligence System</strong>
</p>

---

## Overview

VedaAI lets teachers **create assignments**, **generate structured question papers with AI** (via background jobs), and **view polished exam-style output** — matching the provided Figma designs.

| Flow | Description |
| --- | --- |
| Create | Form with file upload, due date, question types, counts, marks, instructions |
| Generate | API → BullMQ → worker → structured JSON (not raw LLM text) |
| View | Exam paper UI with student fields, sections, difficulty badges, PDF download |

---

## Quick start

### Prerequisites

- Node.js 20+
- Docker Desktop (for MongoDB + Redis), **or** your own instances

### 1. Infrastructure

```bash
docker compose up -d
```

### 2. Backend

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

API: `http://localhost:4000` · WebSocket: `ws://localhost:4000/ws`

Optional: set `OPENAI_API_KEY` in `server/.env` for real LLM generation. Without it, a structured mock paper is generated (same pipeline).

### 3. Frontend

```bash
cp .env.local.example .env.local
npm install
npm run dev
```

App: `http://localhost:3000`

### Run both (recommended)

```bash
npm run dev:all
```

---

## Architecture

```mermaid
flowchart LR
  subgraph Frontend
    UI[Next.js + Zustand]
    WS_C[WebSocket Client]
  end
  subgraph Backend
    API[Express API]
    Q[BullMQ Queue]
    W[Generation Worker]
    WS_S[WebSocket Hub]
  end
  subgraph Data
    M[(MongoDB)]
    R[(Redis)]
  end
  UI --> API
  UI --> WS_C
  WS_C --> WS_S
  API --> M
  API --> Q
  Q --> R
  W --> Q
  W --> M
  W --> WS_S
```

| Component | Role |
| --- | --- |
| **Next.js** | Figma-aligned UI: assignments list, empty state, create form, output page |
| **Zustand** | Assignment list + create-form state |
| **WebSocket** | Real-time job progress / completion |
| **Express** | REST API for CRUD, create, regenerate, PDF |
| **MongoDB** | Assignments + parsed `generatedPaper` JSON |
| **Redis + BullMQ** | Job queue for AI generation |
| **AI service** | Prompt → JSON schema parse → sections/questions/difficulty/marks |
| **PDF service** | Server-side PDFKit export (bonus) |

---

## Project structure

```
app/                 # Next.js pages (dashboard layout)
components/          # Sidebar, forms, question paper
lib/                 # API client, WebSocket, types
store/               # Zustand stores
server/              # Express + worker + queue
shared/              # Shared TypeScript types
public/              # Banner & assets
```

---

## Features checklist (assignment spec)

- [x] Assignment creation form (Figma): upload, due date, question types, steppers, totals, instructions
- [x] Validation (required due date, positive counts/marks)
- [x] Zustand state management
- [x] WebSocket job updates
- [x] Structured AI output (sections, questions, difficulty, marks) — never raw LLM dump
- [x] Node.js + Express (TypeScript), MongoDB, Redis, BullMQ
- [x] Output page: student info lines, sections, difficulty badges, marks
- [x] Mobile-responsive layout
- [x] **Bonus:** PDF download, Regenerate, difficulty badges

---

## API

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/assignments` | List assignments |
| `POST` | `/api/assignments` | Create + enqueue generation (`multipart/form-data`) |
| `GET` | `/api/assignments/:id` | Get one |
| `POST` | `/api/assignments/:id/regenerate` | Re-queue generation |
| `GET` | `/api/assignments/:id/pdf` | Download PDF |
| `DELETE` | `/api/assignments/:id` | Delete |
| `WS` | `/ws` | Job progress events |

---

## Approach

1. **Prompt structuring** — Teacher inputs are converted to a strict JSON schema prompt.
2. **Parsing** — Responses are validated with Zod before save (fallback mock uses the same shape).
3. **Async generation** — Create returns immediately; BullMQ worker processes and WebSocket notifies the UI.
4. **UI** — `QuestionPaperView` renders typed `GeneratedPaper`, not LLM strings.

---

## Submission

| Deliverable | Notes |
| --- | --- |
| GitHub repo | This repository |
| Deploy | Deploy frontend (Vercel) + API (Railway/Render) + MongoDB Atlas + Redis Cloud |
| README | Architecture above |

---

<p align="center">
  <sub>VedaAI · Full Stack Engineering Assignment</sub>
</p>
