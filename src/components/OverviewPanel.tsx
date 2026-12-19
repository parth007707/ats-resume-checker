import { useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileDown,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ActiveView, AiSuggestionResponse, AnalysisResult } from '../types/ats';
import { buildTextReport } from '../lib/exportReport';
import { downloadPdfReport } from '../lib/pdfReport';
import { ScoreGauge } from './ScoreGauge';

interface OverviewPanelProps {
  result: AnalysisResult;
  aiSuggestions: AiSuggestionResponse | null;
  isDark: boolean;
  onNavigate: (view: ActiveView) => void;
}

export function OverviewPanel({
  result,
  aiSuggestions,
  isDark,
  onNavigate,
}: OverviewPanelProps) {
  const [copied, setCopied] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [expandedCat, setExpandedCat] = useState<string | null>(null);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildTextReport(result));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable.
    }
  };

  const handleDownloadPdf = async () => {
    setExportingPdf(true);
    try {
      await downloadPdfReport(result, aiSuggestions);
    } finally {
      setExportingPdf(false);
    }
  };

  const chartData = result.categories.map((c) => ({
    name: c.label,
    percentage: c.percentage,
    earned: c.score,
    max: c.maxScore,
  }));

  const barColor = (pct: number) => {
    if (pct >= 80) return isDark ? '#22c55e' : '#15803d';
    if (pct >= 60) return isDark ? '#60a5fa' : '#1d4ed8';
    if (pct >= 45) return isDark ? '#f59e0b' : '#b45309';
    return isDark ? '#f87171' : '#b91c1c';
  };

  const passedCount = result.checks.filter((c) => c.status === 'pass').length;
  const warningCount = result.checks.filter((c) => c.status === 'warning').length;
  const issueCount = result.checks.filter((c) => c.status === 'issue').length;

  return (
    <div className="space-y-6">
      {/* Main Score & Actions Card */}
      <div className="rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 p-6 dark:border-slate-800">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 truncate">
                {result.resumeTitle}
              </h2>
              <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  {result.hasJobDescription
                    ? 'Matched to Job Description'
                    : 'General ATS Check'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {result.metrics.wordCount} words
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {passedCount} pass, {warningCount} warn, {issueCount} issues
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={() => void handleDownloadPdf()}
                disabled={exportingPdf}
                className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {exportingPdf ? (
                  <FileDown className="h-3.5 w-3.5" />
                ) : (
                  <Download className="h-3.5 w-3.5" />
                )}
                {exportingPdf ? 'Generating...' : 'PDF Report'}
              </button>
            </div>
          </div>

          <div className="mt-6">
            <ScoreGauge
              score={result.overallScore}
              label={result.gradeLabel}
              isDark={isDark}
            />
          </div>
        </div>

        {/* Category Chart */}
        <div className="border-b border-slate-200 p-6 dark:border-slate-800">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Category Scores
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('audit')}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 whitespace-nowrap shrink-0 cursor-pointer"
            >
              View audit
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 4, right: 20, bottom: 4, left: 8 }}
              >
                <CartesianGrid
                  horizontal={false}
                  stroke={isDark ? '#1e293b' : '#e2e8f0'}
                  strokeDasharray="3 3"
                />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 11 }}
                  axisLine={{ stroke: isDark ? '#334155' : '#cbd5e1' }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={82}
                  tick={{ fill: isDark ? '#cbd5e1' : '#334155', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: isDark ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.04)' }}
                  contentStyle={{
                    backgroundColor: isDark ? '#0f172a' : '#ffffff',
                    borderColor: isDark ? '#334155' : '#e2e8f0',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: isDark ? '#e2e8f0' : '#0f172a',
                  }}
                  formatter={(_value, _name, item) => {
                    const p = item?.payload as { earned: number; max: number; percentage: number };
                    return [`${p.earned} / ${p.max} pts (${p.percentage}%)`, 'Score'];
                  }}
                />
                <Bar dataKey="percentage" radius={[0, 4, 4, 0]} barSize={20}>
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={barColor(entry.percentage)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Transparent calculation breakdown */}
          <div className="mt-4 divide-y divide-slate-100 rounded-md border border-slate-100 dark:divide-slate-800 dark:border-slate-800">
            {result.categories.map((cat) => {
              const isOpen = expandedCat === cat.id;
              return (
                <div key={cat.id}>
                  <button
                    type="button"
                    onClick={() => setExpandedCat(isOpen ? null : cat.id)}
                    className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left text-xs hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                  >
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {cat.label}
                    </span>
                    <span className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                        {cat.score} / {cat.maxScore} pts
                      </span>
                      {isOpen ? (
                        <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                      )}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs text-slate-600 leading-relaxed dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-300">
                      <p className="font-medium text-slate-800 dark:text-slate-200">
                        How this score is calculated:
                      </p>
                      <p className="mt-0.5">{cat.formulaExplanation}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border-b border-slate-200 dark:divide-slate-800 dark:border-slate-800">
          <div className="p-4">
            <dt className="text-xs text-slate-500 dark:text-slate-400">Keywords</dt>
            <dd className="mt-1 font-mono text-lg font-semibold text-slate-900 dark:text-white tabular-nums">
              {result.matchedKeywordsCount}/{result.totalKeywordsCount}
            </dd>
          </div>
          <div className="p-4">
            <dt className="text-xs text-slate-500 dark:text-slate-400">Quantified</dt>
            <dd className="mt-1 font-mono text-lg font-semibold text-slate-900 dark:text-white tabular-nums">
              {result.metrics.quantifiedBulletCount}/{result.metrics.bulletCount}
            </dd>
          </div>
          <div className="p-4">
            <dt className="text-xs text-slate-500 dark:text-slate-400">Est. Years</dt>
            <dd className="mt-1 font-mono text-lg font-semibold text-slate-900 dark:text-white tabular-nums">
              {result.metrics.detectedYearsExperience !== null
                ? `${result.metrics.detectedYearsExperience}y`
                : '—'}
            </dd>
          </div>
          <div className="p-4">
            <dt className="text-xs text-slate-500 dark:text-slate-400">Sections</dt>
            <dd className="mt-1 font-mono text-lg font-semibold text-slate-900 dark:text-white tabular-nums">
              {result.sections.filter((s) => s.found).length}/{result.sections.length}
            </dd>
          </div>
        </div>

        {/* Strengths & Weaknesses */}
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200 border-b border-slate-200 dark:divide-slate-800 dark:border-slate-800">
          <div className="p-6">
            <h3 className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
              Strengths
            </h3>
            {result.strengths.length > 0 ? (
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {result.strengths.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Add more structured sections and concrete metrics to build strengths.
              </p>
            )}
          </div>

          <div className="p-6">
            <h3 className="text-sm font-semibold text-amber-700 dark:text-amber-400">
              Weaknesses
            </h3>
            {result.weaknesses.length > 0 ? (
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {result.weaknesses.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-emerald-700 dark:text-emerald-400">
                No major weaknesses detected by automated checks.
              </p>
            )}
          </div>
        </div>

        {/* Actionable Recommendations */}
        <div className="p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Actionable Recommendations
            </h3>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('keywords')}
                className="text-xs font-medium text-blue-700 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Keyword gaps
              </button>
              <button
                type="button"
                onClick={() => onNavigate('assistant')}
                className="text-xs font-medium text-blue-700 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 whitespace-nowrap shrink-0 cursor-pointer"
              >
                AI Coach
              </button>
            </div>
          </div>

          {result.recommendations.length > 0 ? (
            <ol className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300 list-decimal list-inside">
              {result.recommendations.map((rec, idx) => (
                <li key={idx} className="leading-relaxed">
                  {rec}
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-2 text-sm text-emerald-700 dark:text-emerald-400">
              All automated checks passed.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
