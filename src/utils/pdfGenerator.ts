import { jsPDF } from 'jspdf';
import { AppLanguage, MockTestPaper, PaperSection, PYQPaper } from '../types';

export interface PrintableDocument {
  id: string;
  title: string;
  subtitle: string;
  metaLine: string;
  totalMarks: number;
  duration: string;
  generalInstructions: string[];
  sections: PaperSection[];
}

interface PdfLocaleLabels {
  archiveHeader: string;
  maxMarks: string;
  timeAllowed: string;
  instructionsHeading: string;
  modelSolutionLabel: string;
  markSingular: string;
  markPlural: string;
  pageLabel: string;
  ofLabel: string;
}

export const PDF_LOCALE_LABELS: Record<AppLanguage, PdfLocaleLabels> = {
  en: {
    archiveHeader: 'CLASS 10 EXAMINATION ARCHIVE',
    maxMarks: 'MAX MARKS',
    timeAllowed: 'TIME',
    instructionsHeading: 'General Instructions',
    modelSolutionLabel: 'Model Solution',
    markSingular: 'Mark',
    markPlural: 'Marks',
    pageLabel: 'Page',
    ofLabel: 'of',
  },
  bn: {
    archiveHeader: 'দশম শ্রেণির বোর্ড পরীক্ষার প্রশ্নপত্র',
    maxMarks: 'পূর্ণমান',
    timeAllowed: 'সময়',
    instructionsHeading: 'সাধারণ নির্দেশাবলী',
    modelSolutionLabel: 'আদর্শ উত্তর',
    markSingular: 'নম্বর',
    markPlural: 'নম্বর',
    pageLabel: 'পৃষ্ঠা',
    ofLabel: 'এর মধ্যে',
  },
  hi: {
    archiveHeader: 'कक्षा 10 बोर्ड परीक्षा प्रश्नपत्र',
    maxMarks: 'पूर्णांक',
    timeAllowed: 'समय',
    instructionsHeading: 'सामान्य निर्देश',
    modelSolutionLabel: 'मॉडल उत्तर',
    markSingular: 'अंक',
    markPlural: 'अंक',
    pageLabel: 'पृष्ठ',
    ofLabel: 'में से',
  },
};

function sanitizePdfText(input: string): string {
  return input
    .replace(/₹/g, 'Rs. ')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/¹/g, '^1')
    .replace(/⁰/g, '^0')
    .replace(/₁/g, '_1')
    .replace(/₂/g, '_2')
    .replace(/₃/g, '_3')
    .replace(/₄/g, '_4')
    .replace(/θ/g, 'theta')
    .replace(/π/g, 'pi')
    .replace(/≠/g, '!=')
    .replace(/≈/g, '~=')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=')
    .replace(/∝/g, 'proportional to ')
    .replace(/⇒/g, '=>')
    .replace(/→/g, '->')
    .replace(/−/g, '-')
    .replace(/–/g, '-')
    .replace(/—/g, '--')
    .replace(/×/g, 'x')
    .replace(/°/g, ' deg')
    .replace(/√/g, 'sqrt')
    .replace(/Δ/g, 'Delta')
    .replace(/Ω/g, 'Ohm')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'");
}

export function mockTestToPrintable(paper: MockTestPaper): PrintableDocument {
  return {
    id: paper.id,
    title: paper.title,
    subtitle: `${paper.subject} · ${paper.syllabusScope}`,
    metaLine: `Difficulty: ${paper.difficulty} | Updated: ${paper.updatedAt}`,
    totalMarks: paper.totalMarks,
    duration: paper.duration,
    generalInstructions: paper.generalInstructions,
    sections: paper.sections,
  };
}

export function pyqToPrintable(paper: PYQPaper): PrintableDocument {
  return {
    id: paper.id,
    title: `${paper.subject} Board Question Paper (${paper.year})`,
    subtitle: `${paper.boardExam} · Paper Code: ${paper.paperCode}`,
    metaLine: `Topics: ${paper.topicsCovered.join(', ')}`,
    totalMarks: paper.totalMarks,
    duration: paper.duration,
    generalInstructions: paper.generalInstructions,
    sections: paper.sections,
  };
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const testLine = current ? `${current} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = testLine;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}

function downloadUnicodeCanvasPdf(
  docData: PrintableDocument,
  includeSolutions: boolean,
  pdfLanguage: AppLanguage
): void {
  const labels = PDF_LOCALE_LABELS[pdfLanguage];
  // 150 DPI A4 canvas (1240 x 1754) for crisp Bengali/Hindi Unicode typography
  const W = 1240;
  const H = 1754;
  const margin = 84;
  const contentW = W - margin * 2;
  const bottomLimit = H - 90;

  const pages: HTMLCanvasElement[] = [];

  const createPage = (): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } => {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
    ctx.textBaseline = 'top';
    pages.push(canvas);
    return { canvas, ctx };
  };

  let { ctx } = createPage();
  let y = 78;

  const ensureSpace = (needed: number) => {
    if (y + needed > bottomLimit) {
      ({ ctx } = createPage());
      y = 78;
    }
  };

  // Masthead
  ctx.fillStyle = '#475569';
  ctx.font = '600 20px "Noto Sans Bengali", "Noto Sans Devanagari", "DM Sans", sans-serif';
  ctx.fillText(labels.archiveHeader, margin, y);
  y += 32;

  ctx.fillStyle = '#0f172a';
  ctx.font = '700 34px "Noto Sans Bengali", "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
  for (const line of wrapCanvasText(ctx, docData.title, contentW)) {
    ctx.fillText(line, margin, y);
    y += 44;
  }

  ctx.fillStyle = '#475569';
  ctx.font = '400 22px "Noto Sans Bengali", "Noto Sans Devanagari", "DM Sans", sans-serif';
  for (const line of wrapCanvasText(ctx, docData.subtitle, contentW)) {
    ctx.fillText(line, margin, y);
    y += 30;
  }
  y += 8;

  ctx.fillStyle = '#0369a1';
  ctx.font = '600 21px "Noto Sans Bengali", "Noto Sans Devanagari", "DM Sans", sans-serif';
  ctx.fillText(
    `${labels.maxMarks}: ${docData.totalMarks}   |   ${labels.timeAllowed}: ${docData.duration}`,
    margin,
    y
  );
  y += 34;

  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(margin, y);
  ctx.lineTo(W - margin, y);
  ctx.stroke();
  y += 26;

  // General Instructions
  if (docData.generalInstructions.length > 0) {
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 22px "Noto Sans Bengali", "Noto Sans Devanagari", "DM Sans", sans-serif';
    ctx.fillText(`${labels.instructionsHeading}:`, margin, y);
    y += 32;

    ctx.fillStyle = '#334155';
    ctx.font = '400 20px "Noto Sans Bengali", "Noto Sans Devanagari", "DM Sans", sans-serif';
    docData.generalInstructions.forEach((inst, idx) => {
      const lines = wrapCanvasText(ctx, `${idx + 1}. ${inst}`, contentW);
      ensureSpace(lines.length * 28 + 8);
      for (const line of lines) {
        ctx.fillText(line, margin, y);
        y += 28;
      }
      y += 4;
    });
    y += 16;
  }

  // Sections
  docData.sections.forEach((section) => {
    ensureSpace(80);
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(margin, y, contentW, 44);
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 23px "Noto Sans Bengali", "Noto Sans Devanagari", "DM Sans", sans-serif';
    ctx.fillText(section.sectionTitle, margin + 14, y + 10);
    y += 54;

    ctx.fillStyle = '#475569';
    ctx.font = 'italic 19px "Noto Sans Bengali", "Noto Sans Devanagari", "DM Sans", sans-serif';
    for (const line of wrapCanvasText(ctx, section.instructions, contentW)) {
      ctx.fillText(line, margin, y);
      y += 26;
    }
    y += 10;

    section.questions.forEach((q) => {
      const markUnit = q.marks === 1 ? labels.markSingular : labels.markPlural;
      const qText = `Q${q.qNo}. [${q.marks} ${markUnit}] ${q.prompt}`;
      ctx.font = '500 21px "Noto Sans Bengali", "Noto Sans Devanagari", "DM Sans", sans-serif';
      const qLines = wrapCanvasText(ctx, qText, contentW);
      ensureSpace(qLines.length * 30 + 28);

      ctx.fillStyle = '#0f172a';
      for (const line of qLines) {
        ctx.fillText(line, margin, y);
        y += 30;
      }

      if (q.options && q.options.length > 0) {
        ctx.fillStyle = '#334155';
        ctx.font = '400 20px "Noto Sans Bengali", "Noto Sans Devanagari", "DM Sans", sans-serif';
        q.options.forEach((opt, i) => {
          const optLabel = String.fromCharCode(97 + i);
          const optLines = wrapCanvasText(ctx, `(${optLabel}) ${opt}`, contentW - 32);
          ensureSpace(optLines.length * 28 + 4);
          for (const line of optLines) {
            ctx.fillText(line, margin + 28, y);
            y += 28;
          }
        });
      }

      if (includeSolutions && q.solutionHint) {
        ctx.font = '600 20px "Noto Sans Bengali", "Noto Sans Devanagari", "DM Sans", sans-serif';
        const solLines = wrapCanvasText(
          ctx,
          `${labels.modelSolutionLabel}: ${q.solutionHint}`,
          contentW - 24
        );
        ensureSpace(solLines.length * 28 + 18);
        ctx.fillStyle = '#0369a1';
        for (const line of solLines) {
          ctx.fillText(line, margin + 18, y);
          y += 28;
        }
        y += 8;
      }

      y += 14;
    });

    y += 14;
  });

  // Page numbers + embed into jsPDF
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  pages.forEach((canvas, idx) => {
    const c = canvas.getContext('2d')!;
    c.fillStyle = '#64748b';
    c.font = '400 18px "Noto Sans Bengali", "Noto Sans Devanagari", "DM Sans", sans-serif';
    const footerText = `BoardPrep 10 · ${labels.pageLabel} ${idx + 1} ${labels.ofLabel} ${pages.length}`;
    const textW = c.measureText(footerText).width;
    c.fillText(footerText, (W - textW) / 2, H - 54);

    if (idx > 0) pdf.addPage();
    const imgData = canvas.toDataURL('image/jpeg', 0.92);
    pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);
  });

  const suffix = includeSolutions ? '-with-solutions' : '';
  const safeName = docData.id.replace(/[^a-z0-9-_]/gi, '-').toLowerCase();
  pdf.save(`${safeName}-${pdfLanguage}${suffix}.pdf`);
}

export function downloadDocumentAsPdf(
  docData: PrintableDocument,
  includeSolutions: boolean = false,
  pdfLanguage: AppLanguage = 'en'
): void {
  if (pdfLanguage !== 'en') {
    downloadUnicodeCanvasPdf(docData, includeSolutions, pdfLanguage);
    return;
  }

  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const maxWidth = pageWidth - margin * 2;
  let y = 18;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 16) {
      doc.addPage();
      y = 18;
    }
  };

  // Header Banner
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  const titleLines = doc.splitTextToSize(sanitizePdfText(docData.title), maxWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 6 + 2;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  const subLines = doc.splitTextToSize(sanitizePdfText(docData.subtitle), maxWidth);
  doc.text(subLines, margin, y);
  y += subLines.length * 4.5 + 2;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text(
    sanitizePdfText(`Class 10 Board Prep   |   Maximum Marks: ${docData.totalMarks}   |   Time Allowed: ${docData.duration}`),
    margin,
    y
  );
  y += 4;

  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y, pageWidth - margin, y);
  y += 6;

  // General Instructions
  if (docData.generalInstructions.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('General Instructions:', margin, y);
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    docData.generalInstructions.forEach((inst, idx) => {
      const lines = doc.splitTextToSize(`${idx + 1}. ${sanitizePdfText(inst)}`, maxWidth);
      ensureSpace(lines.length * 4.5 + 2);
      doc.text(lines, margin, y);
      y += lines.length * 4.5 + 1;
    });
    y += 4;
  }

  // Sections & Questions
  docData.sections.forEach((section) => {
    ensureSpace(16);
    doc.setFillColor(241, 245, 249);
    doc.rect(margin, y - 4, maxWidth, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(sanitizePdfText(section.sectionTitle), margin + 2, y + 1);
    y += 7;

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text(sanitizePdfText(section.instructions), margin, y);
    y += 5.5;

    section.questions.forEach((q) => {
      const qHeader = `Q${q.qNo}. (${q.marks} ${q.marks === 1 ? 'Mark' : 'Marks'})`;
      const qPromptLines = doc.splitTextToSize(
        `${qHeader} ${sanitizePdfText(q.prompt)}`,
        maxWidth
      );
      ensureSpace(qPromptLines.length * 5 + 8);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      doc.text(qPromptLines, margin, y);
      y += qPromptLines.length * 4.8 + 1.5;

      if (q.options && q.options.length > 0) {
        q.options.forEach((opt, i) => {
          const optLabel = String.fromCharCode(97 + i);
          const optLines = doc.splitTextToSize(
            `   (${optLabel}) ${sanitizePdfText(opt)}`,
            maxWidth - 4
          );
          ensureSpace(optLines.length * 4.5 + 1);
          doc.setFontSize(9);
          doc.setTextColor(51, 65, 85);
          doc.text(optLines, margin, y);
          y += optLines.length * 4.3 + 0.8;
        });
      }

      if (includeSolutions && q.solutionHint) {
        const solLines = doc.splitTextToSize(
          `Model Solution: ${sanitizePdfText(q.solutionHint)}`,
          maxWidth - 6
        );
        ensureSpace(solLines.length * 4.5 + 3);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.8);
        doc.setTextColor(3, 105, 161);
        doc.text(solLines, margin + 3, y + 1);
        y += solLines.length * 4.4 + 3;
      }

      y += 2.5;
    });

    y += 3;
  });

  // Footer page numbers
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `BoardPrep 10 — Class 10 Study Hub | Page ${p} of ${totalPages}`,
      pageWidth / 2,
      pageHeight - 8,
      { align: 'center' }
    );
  }

  const suffix = includeSolutions ? '-with-solutions' : '';
  const safeName = docData.id.replace(/[^a-z0-9-_]/gi, '-').toLowerCase();
  doc.save(`${safeName}${suffix}.pdf`);
}
