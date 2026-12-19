import type { AiSuggestionResponse, AnalysisResult } from '../types/ats';

export async function downloadPdfReport(
  result: AnalysisResult,
  aiSuggestions?: AiSuggestionResponse | null
): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 48;
  const maxTextWidth = pageWidth - marginX * 2;
  let y = 52;

  const ensureSpace = (needed = 28) => {
    if (y + needed > pageHeight - 48) {
      doc.addPage();
      y = 52;
    }
  };

  const writeWrapped = (
    text: string,
    opts?: { fontSize?: number; bold?: boolean; color?: [number, number, number]; gapAfter?: number; indent?: number }
  ) => {
    const fontSize = opts?.fontSize ?? 10;
    const indent = opts?.indent ?? 0;
    doc.setFont('helvetica', opts?.bold ? 'bold' : 'normal');
    doc.setFontSize(fontSize);
    const [r, g, b] = opts?.color ?? [30, 41, 59];
    doc.setTextColor(r, g, b);

    const lines = doc.splitTextToSize(text, maxTextWidth - indent) as string[];
    const lineHeight = fontSize * 1.4;
    for (const line of lines) {
      ensureSpace(lineHeight + 4);
      doc.text(line, marginX + indent, y);
      y += lineHeight;
    }
    if (opts?.gapAfter) y += opts.gapAfter;
  };

  const writeSectionHeading = (title: string) => {
    ensureSpace(40);
    y += 10;
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.75);
    doc.line(marginX, y, pageWidth - marginX, y);
    y += 18;
    writeWrapped(title, { fontSize: 12, bold: true, color: [15, 23, 42], gapAfter: 4 });
  };

  // Header
  writeWrapped('ATS Resume Evaluation Report', {
    fontSize: 20,
    bold: true,
    color: [15, 23, 42],
    gapAfter: 6,
  });
  writeWrapped(
    `${result.resumeTitle}${result.fileName ? ` (${result.fileName})` : ''}`,
    { fontSize: 11, color: [71, 85, 105], gapAfter: 3 }
  );
  writeWrapped(
    `Generated: ${new Date(result.analyzedAt).toLocaleString()}   |   Mode: ${
      result.hasJobDescription ? 'Matched to Job Description' : 'General Readiness Check'
    }`,
    { fontSize: 9, color: [100, 116, 139], gapAfter: 14 }
  );

  // Overall Score Box
  ensureSpace(64);
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(marginX, y, maxTextWidth, 56, 6, 6, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(29, 78, 216);
  doc.text(`${result.overallScore} / 100`, marginX + 16, y + 35);
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text(result.gradeLabel, marginX + 124, y + 26);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Words: ${result.metrics.wordCount}  •  Keywords matched: ${result.matchedKeywordsCount}/${result.totalKeywordsCount}  •  Bullets: ${result.metrics.bulletCount} (${result.metrics.quantifiedBulletCount} quantified)`,
    marginX + 124,
    y + 42
  );
  y += 74;

  // Category Breakdown
  writeSectionHeading('Category Score Breakdown');
  for (const cat of result.categories) {
    ensureSpace(34);
    writeWrapped(`${cat.label}: ${cat.score} / ${cat.maxScore} pts (${cat.percentage}%)`, {
      fontSize: 10.5,
      bold: true,
      color: [15, 23, 42],
      gapAfter: 1,
    });
    writeWrapped(cat.formulaExplanation, {
      fontSize: 8.8,
      color: [71, 85, 105],
      gapAfter: 6,
      indent: 8,
    });
  }

  // Keyword Gap Analysis
  writeSectionHeading('Keyword Gap Analysis');
  const groups: Array<{ id: 'technical' | 'tool' | 'soft'; label: string }> = [
    { id: 'technical', label: 'Technical Skills' },
    { id: 'tool', label: 'Tools & Platforms' },
    { id: 'soft', label: 'Soft Skills' },
  ];
  for (const g of groups) {
    const items = result.keywords.filter((k) => k.group === g.id);
    if (items.length === 0) continue;
    const matched = items.filter((k) => k.matched).map((k) => k.term);
    const missing = items.filter((k) => !k.matched).map((k) => k.term);
    writeWrapped(g.label, { fontSize: 10.5, bold: true, color: [15, 23, 42], gapAfter: 2 });
    writeWrapped(`Matched (${matched.length}): ${matched.length > 0 ? matched.join(', ') : 'None'}`, {
      fontSize: 9.2,
      color: [21, 128, 61],
      indent: 8,
      gapAfter: 2,
    });
    writeWrapped(`Missing (${missing.length}): ${missing.length > 0 ? missing.join(', ') : 'None'}`, {
      fontSize: 9.2,
      color: missing.length > 0 ? [185, 28, 28] : [71, 85, 105],
      indent: 8,
      gapAfter: 6,
    });
  }

  // Strengths & Weaknesses
  writeSectionHeading('Strengths');
  if (result.strengths.length > 0) {
    for (const item of result.strengths) {
      writeWrapped(`• ${item}`, { fontSize: 9.5, indent: 6, gapAfter: 3 });
    }
  } else {
    writeWrapped('No checks passed yet. Review the recommendations below.', { fontSize: 9.5, color: [100, 116, 139] });
  }

  writeSectionHeading('Weaknesses');
  if (result.weaknesses.length > 0) {
    for (const item of result.weaknesses) {
      writeWrapped(`• ${item}`, { fontSize: 9.5, indent: 6, gapAfter: 3 });
    }
  } else {
    writeWrapped('No major weaknesses detected.', { fontSize: 9.5, color: [21, 128, 61] });
  }

  // Actionable Recommendations
  writeSectionHeading('Actionable Recommendations');
  if (result.recommendations.length > 0) {
    result.recommendations.forEach((rec, idx) => {
      writeWrapped(`${idx + 1}. ${rec}`, { fontSize: 9.5, indent: 6, gapAfter: 4 });
    });
  } else {
    writeWrapped('All automated checks passed.', { fontSize: 9.5, color: [21, 128, 61] });
  }

  // Optional AI Suggestions
  if (aiSuggestions && aiSuggestions.bulletImprovements.length > 0) {
    writeSectionHeading('AI Resume Assistant Suggestions (Grounded)');
    if (aiSuggestions.summary) {
      writeWrapped(aiSuggestions.summary, { fontSize: 9.3, color: [51, 65, 85], gapAfter: 6 });
    }
    aiSuggestions.bulletImprovements.slice(0, 5).forEach((item, idx) => {
      writeWrapped(`${idx + 1}. Original: ${item.original}`, {
        fontSize: 8.8,
        color: [100, 116, 139],
        indent: 6,
        gapAfter: 1,
      });
      writeWrapped(`Improved: ${item.improved}`, {
        fontSize: 9.2,
        bold: true,
        color: [15, 23, 42],
        indent: 14,
        gapAfter: 1,
      });
      writeWrapped(`Reason: ${item.rationale}`, {
        fontSize: 8.6,
        color: [71, 85, 105],
        indent: 14,
        gapAfter: 6,
      });
    });
  }

  // Page footer
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `ATS Resume Checker — Processed in memory, not permanently stored   |   Page ${p} of ${totalPages}`,
      marginX,
      pageHeight - 24
    );
  }

  const slug =
    result.resumeTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40) || 'resume';
  doc.save(`ats-report-${slug}.pdf`);
}
