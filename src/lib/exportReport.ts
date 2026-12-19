import type { AnalysisResult } from '../types/ats';

export function buildTextReport(result: AnalysisResult): string {
  const lines: string[] = [
    'ATS Resume Evaluation Report',
    `Resume: ${result.resumeTitle}${result.fileName ? ` (${result.fileName})` : ''}`,
    `Analyzed: ${new Date(result.analyzedAt).toLocaleString()}`,
    `Overall Score: ${result.overallScore}/100 (${result.gradeLabel})`,
    `Mode: ${result.hasJobDescription ? 'Matched against Job Description' : 'General Readiness Check'}`,
    '',
    'Category Breakdown',
    '------------------',
    ...result.categories.map(
      (c) => `- ${c.label}: ${c.score}/${c.maxScore} pts (${c.percentage}%) — ${c.formulaExplanation}`
    ),
    '',
    'Keyword Gaps',
    '------------',
    ...(['technical', 'tool', 'soft'] as const).map((g) => {
      const items = result.keywords.filter((k) => k.group === g && !k.matched).map((k) => k.term);
      const label = g === 'technical' ? 'Technical' : g === 'tool' ? 'Tools' : 'Soft Skills';
      return `- Missing ${label}: ${items.length > 0 ? items.join(', ') : 'None'}`;
    }),
    '',
    'Recommendations',
    '---------------',
    ...(result.recommendations.length > 0
      ? result.recommendations.map((r, i) => `${i + 1}. ${r}`)
      : ['All automated checks passed.']),
  ];

  return lines.join('\n');
}
