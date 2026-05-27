import { z } from "zod";
import { config } from "../config.js";
import type { GeneratedPaper, QuestionTypeRow } from "../types.js";

const paperSchema = z.object({
  schoolName: z.string(),
  subject: z.string(),
  className: z.string(),
  timeAllowed: z.string(),
  maximumMarks: z.number(),
  generalInstruction: z.string(),
  sections: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      instruction: z.string(),
      questions: z.array(
        z.object({
          number: z.number(),
          text: z.string(),
          difficulty: z.enum(["easy", "medium", "hard"]),
          marks: z.number(),
        })
      ),
    })
  ),
  answerKey: z
    .array(z.object({ number: z.number(), answer: z.string() }))
    .optional(),
});

function buildPrompt(
  questionTypes: QuestionTypeRow[],
  totalQuestions: number,
  totalMarks: number,
  additionalInstructions?: string
) {
  const typesSummary = questionTypes
    .map(
      (q) =>
        `- ${q.type}: ${q.numQuestions} questions, ${q.marksPerQuestion} marks each`
    )
    .join("\n");

  return `You are an expert exam paper generator for Indian CBSE schools.
Generate a structured question paper as JSON only (no markdown).

Requirements:
- Total questions: ${totalQuestions}
- Total marks: ${totalMarks}
- Question types breakdown:
${typesSummary}
${additionalInstructions ? `- Teacher instructions: ${additionalInstructions}` : ""}

Return JSON matching this exact shape:
{
  "schoolName": "Delhi Public School, Sector-4, Bokaro",
  "subject": "Science",
  "className": "8th",
  "timeAllowed": "3 hours",
  "maximumMarks": ${totalMarks},
  "generalInstruction": "All questions are compulsory unless stated otherwise.",
  "sections": [
    {
      "id": "A",
      "title": "Section A - Short Answer Questions",
      "instruction": "Attempt all questions. Each question carries X marks.",
      "questions": [
        { "number": 1, "text": "...", "difficulty": "easy|medium|hard", "marks": 2 }
      ]
    }
  ],
  "answerKey": [{ "number": 1, "answer": "..." }]
}

Group questions into sections (A, B, C) by question type. Use difficulty labels easy, medium, or hard.`;
}

function mockPaper(
  questionTypes: QuestionTypeRow[],
  totalMarks: number,
  additionalInstructions?: string
): GeneratedPaper {
  const subject =
    additionalInstructions?.toLowerCase().includes("english")
      ? "English"
      : "Science";
  const sections = questionTypes.map((qt, idx) => {
    const sectionId = String.fromCharCode(65 + idx);
    const questions = Array.from({ length: qt.numQuestions }, (_, i) => {
      const num =
        questionTypes
          .slice(0, idx)
          .reduce((s, x) => s + x.numQuestions, 0) + i + 1;
      const difficulties = ["easy", "medium", "hard"] as const;
      const difficulty = difficulties[i % 3];
      const topics =
        subject === "Science"
          ? [
              "Define electroplating. Explain its purpose.",
              "What is electrolysis? Name the ions present in an aqueous solution of sodium chloride.",
              "Explain why a copper plate gets coated with silver during electroplating.",
              "List two applications of electrolysis in daily life.",
              "Differentiate between an electrolyte and a non-electrolyte with one example each.",
              "Why is distilled water a poor conductor of electricity?",
              "Name the products formed at the cathode and anode during electrolysis of water.",
              "What is the chemical formula of rust? How can it be prevented?",
              "Explain the process of electrorefining of copper.",
              "State Faraday's first law of electrolysis in simple terms.",
            ]
          : [
              "Read the passage and answer: What is the main theme?",
              "Identify the figure of speech in the given line.",
              "Write a short paragraph on your favourite season.",
              "Fill in the blank with the correct form of the verb.",
              "Rewrite the sentence in passive voice.",
            ];
      return {
        number: num,
        text: topics[i % topics.length],
        difficulty,
        marks: qt.marksPerQuestion,
      };
    });
    return {
      id: sectionId,
      title: `Section ${sectionId} - ${qt.type}`,
      instruction: `Attempt all questions. Each question carries ${qt.marksPerQuestion} marks.`,
      questions,
    };
  });

  const allQuestions = sections.flatMap((s) => s.questions);
  return {
    schoolName: "Delhi Public School, Sector-4, Bokaro",
    subject,
    className: "8th",
    timeAllowed: "45 minutes",
    maximumMarks: totalMarks,
    generalInstruction:
      "All questions are compulsory unless stated otherwise.",
    sections,
    answerKey: allQuestions.map((q) => ({
      number: q.number,
      answer: `Model answer for question ${q.number}: A clear, concise response covering key concepts.`,
    })),
  };
}

export async function generateQuestionPaper(
  questionTypes: QuestionTypeRow[],
  totalQuestions: number,
  totalMarks: number,
  additionalInstructions?: string
): Promise<GeneratedPaper> {
  const prompt = buildPrompt(
    questionTypes,
    totalQuestions,
    totalMarks,
    additionalInstructions
  );

  if (!config.openaiApiKey) {
    await new Promise((r) => setTimeout(r, 1500));
    return mockPaper(questionTypes, totalMarks, additionalInstructions);
  }

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.openaiApiKey}`,
    },
    body: JSON.stringify({
      model: config.openaiModel,
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You output only valid JSON for exam papers. Never include markdown.",
        },
        { role: "user", content: prompt },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`OpenAI error: ${await res.text()}`);
  }

  const data = (await res.json()) as {
    choices: { message: { content: string } }[];
  };
  const raw = data.choices[0]?.message?.content ?? "{}";
  const parsed = paperSchema.parse(JSON.parse(raw));
  return parsed;
}
