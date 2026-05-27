import PDFDocument from "pdfkit";
import type { GeneratedPaper } from "../types.js";

export function buildQuestionPaperPdf(paper: GeneratedPaper): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: "A4" });
    const chunks: Buffer[] = [];
    doc.on("data", (c) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    doc.fontSize(14).text(paper.schoolName, { align: "center" });
    doc.fontSize(12).text(`Subject: ${paper.subject}`, { align: "center" });
    doc.text(`Class: ${paper.className}`, { align: "center" });
    doc.moveDown(0.5);
    doc.fontSize(10);
    doc.text(`Time Allowed: ${paper.timeAllowed}`, { continued: false });
    doc.text(`Maximum Marks: ${paper.maximumMarks}`, { align: "right" });
    doc.moveDown();
    doc.text(paper.generalInstruction, { align: "center" });
    doc.moveDown();
    doc.text("Name: _________________________");
    doc.text("Roll Number: _________________________");
    doc.text("Section: _________________________");
    doc.moveDown();

    for (const section of paper.sections) {
      doc.fontSize(12).text(section.title, { underline: true });
      doc.fontSize(10).text(section.instruction);
      doc.moveDown(0.3);
      for (const q of section.questions) {
        const diff =
          q.difficulty === "easy"
            ? "Easy"
            : q.difficulty === "medium"
              ? "Moderate"
              : "Challenging";
        doc.text(
          `${q.number}. [${diff}] ${q.text} [${q.marks} Marks]`
        );
      }
      doc.moveDown();
    }

    doc.text("— End of Question Paper —", { align: "center" });
    if (paper.answerKey?.length) {
      doc.addPage();
      doc.fontSize(12).text("Answer Key", { underline: true });
      doc.moveDown(0.3);
      for (const a of paper.answerKey) {
        doc.fontSize(10).text(`${a.number}. ${a.answer}`);
      }
    }

    doc.end();
  });
}
