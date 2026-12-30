import { formatDate } from "./format";

// The built in PDF fonts only cover Latin text, so swap the common characters they lack.
const latin = (text) =>
  String(text || "")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/…/g, "...")
    .replace(/[^\x20-\x7E\xA0-\xFF\n]/g, "");

export async function downloadReport(session) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const left = 56;
  const width = doc.internal.pageSize.getWidth() - left * 2;
  const bottom = doc.internal.pageSize.getHeight() - 56;
  let y = 64;

  const write = (text, { size = 11, bold = false, gap = 8, color = [23, 39, 77] } = {}) => {
    doc.setFont("helvetica", bold ? "bold" : "normal").setFontSize(size).setTextColor(...color);
    for (const line of doc.splitTextToSize(latin(text), width)) {
      if (y > bottom) {
        doc.addPage();
        y = 64;
      }
      doc.text(line, left, y);
      y += size * 1.4;
    }
    y += gap;
  };
  const grey = { color: [81, 96, 127], size: 10 };

  write("PrepWise AI interview report", { size: 20, bold: true, gap: 2 });
  write(`${session.role}, ${session.difficulty}, ${formatDate(session.createdAt)}`, { ...grey, gap: 14 });
  write(`Overall score: ${session.score} out of 100`, { size: 14, bold: true });
  write(`Technical ${session.technicalScore}   Communication ${session.communicationScore}   Structure ${session.confidenceScore}   Problem solving ${session.problemSolvingScore}`, { gap: 12 });
  write(session.feedback, { gap: 14 });
  if (session.nextPracticePlan?.length) {
    write("Recommended practice", { size: 13, bold: true, gap: 2 });
    session.nextPracticePlan.forEach((item, index) => write(`${index + 1}. ${item}`, { gap: 2 }));
    y += 14;
  }
  session.questions.forEach((item, index) => {
    if (y > bottom - 130) {
      doc.addPage();
      y = 64;
    }
    write(`${index + 1}. ${item.question}`, { size: 13, bold: true, gap: 4 });
    write(`Score: ${item.score} out of 100`, { ...grey, gap: 6 });
    write("Your answer", { ...grey, gap: 0 });
    write(item.answer || "Not answered");
    if (item.analysis) {
      const { wordCount, fillerCount, termsCovered, termsTotal, hasExample } = item.analysis;
      write(`Words: ${wordCount}   Filler words: ${fillerCount}   Question keywords: ${termsCovered} of ${termsTotal}   Concrete example: ${hasExample ? "yes" : "no"}`, grey);
    }
    write("Evaluation", { ...grey, gap: 0 });
    write(item.feedback);
    write("Model answer", { ...grey, gap: 0 });
    write(item.betterAnswer, { gap: 18 });
  });
  doc.save(`PrepWise ${latin(session.role).replace(/[^\w ]/g, "")} report.pdf`);
}
