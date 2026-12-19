import { useMemo, useRef, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Minus, Upload } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { compareResumes } from '../core/atsEngine';
import { parseResumeFile } from '../lib/fileParser';
import type { JobRequirements } from '../types/ats';

interface CompareViewProps {
  initialResumeA: string;
  initialLabelA?: string;
  requirements: JobRequirements;
  jobDescription: string;
  isDark: boolean;
}

export function CompareView({
  initialResumeA,
  initialLabelA,
  requirements,
  jobDescription,
  isDark,
}: CompareViewProps) {
  const [textA, setTextA] = useState(initialResumeA);
  const [labelA, setLabelA] = useState(initialLabelA || 'Version A');
  const [textB, setTextB] = useState('');
  const [labelB, setLabelB] = useState('Version B');
  const [error, setError] = useState<string | null>(null);
  const [parsing, setParsing] = useState<'a' | 'b' | null>(null);

  const inputARef = useRef<HTMLInputElement | null>(null);
  const inputBRef = useRef<HTMLInputElement | null>(null);

  const handleUpload = async (file: File, side: 'a' | 'b') => {
    setError(null);
    setParsing(side);
    try {
      const parsed = await parseResumeFile(file);
      if (side === 'a') {
        setTextA(parsed.text);
        setLabelA(parsed.fileName);
      } else {
        setTextB(parsed.text);
        setLabelB(parsed.fileName);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to extract text from file.'
      );
    } finally {
      setParsing(null);
    }
  };

  const hasJob =
    jobDescription.trim().length >= 20 ||
    requirements.requiredSkills.length > 0 ||
    requirements.preferredSkills.length > 0 ||
    requirements.tools.length > 0 ||
    requirements.softSkills.length > 0;

  const comparison = useMemo(() => {
    if (textA.trim().length < 30 || textB.trim().length < 30) return null;
    return compareResumes(
      textA,
      textB,
      hasJob ? requirements : jobDescription,
      { a: labelA, b: labelB }
    );
  }, [textA, textB, hasJob, requirements, jobDescription, labelA, labelB]);

  const chartData = comparison
    ? comparison.categoryDeltas.map((d) => ({
        name: d.label,
        [comparison.labelA]: Math.round((d.scoreA / d.maxScore) * 100),
        [comparison.labelB]: Math.round((d.scoreB / d.maxScore) * 100),
      }))
    : [];

  const renderDelta = (value: number, suffix = 'pts') => {
    if (value > 0) {
      return (
        <span className="inline-flex items-center gap-0.5 font-mono text-sm font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
          <ArrowUpRight className="h-4 w-4" />+{value} {suffix}
        </span>
      );
    }
    if (value < 0) {
      return (
        <span className="inline-flex items-center gap-0.5 font-mono text-sm font-semibold text-red-700 dark:text-red-400 tabular-nums">
          <ArrowDownRight className="h-4 w-4" />
          {value} {suffix}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 font-mono text-sm text-slate-500 dark:text-slate-400 tabular-nums">
        <Minus className="h-3.5 w-3.5" />0 {suffix}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
          Compare Two Resumes
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {hasJob
            ? 'Comparing both versions against the active job description and edited requirements.'
            : 'Comparing general ATS readiness. Paste a job description in the Analyzer tab for keyword gap deltas.'}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Version A */}
        <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <input
              type="text"
              value={labelA}
              onChange={(e) => setLabelA(e.target.value)}
              aria-label="Version A label"
              className="w-44 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-sm font-semibold text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            <div className="flex items-center gap-2">
              <input
                ref={inputARef}
                type="file"
                accept=".pdf,.docx,.txt,.md"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleUpload(file, 'a');
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => inputARef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
              >
                <Upload className="h-3.5 w-3.5" />
                {parsing === 'a' ? 'Reading...' : 'Upload File'}
              </button>
              {textA && (
                <button
                  type="button"
                  onClick={() => setTextA('')}
                  className="text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
          <textarea
            value={textA}
            onChange={(e) => setTextA(e.target.value)}
            placeholder="Paste or upload resume Version A..."
            rows={10}
            className="w-full resize-y rounded-md border border-slate-200 bg-slate-50/60 p-3 font-mono text-xs leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-200 dark:focus:bg-slate-900"
          />
        </div>

        {/* Version B */}
        <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <input
              type="text"
              value={labelB}
              onChange={(e) => setLabelB(e.target.value)}
              aria-label="Version B label"
              className="w-44 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-sm font-semibold text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            <div className="flex items-center gap-2">
              <input
                ref={inputBRef}
                type="file"
                accept=".pdf,.docx,.txt,.md"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleUpload(file, 'b');
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => inputBRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
              >
                <Upload className="h-3.5 w-3.5" />
                {parsing === 'b' ? 'Reading...' : 'Upload File'}
              </button>
              {textB && (
                <button
                  type="button"
                  onClick={() => setTextB('')}
                  className="text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
          <textarea
            value={textB}
            onChange={(e) => setTextB(e.target.value)}
            placeholder="Paste or upload resume Version B to compare against Version A..."
            rows={10}
            className="w-full resize-y rounded-md border border-slate-200 bg-slate-50/60 p-3 font-mono text-xs leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-200 dark:focus:bg-slate-900"
          />
        </div>
      </div>

      {!comparison ? (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          Add at least 30 characters to both Version A and Version B to see the
          side-by-side score delta and keyword diff.
        </div>
      ) : (
        <div className="space-y-6">
          {/* Summary KPI row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            <div className="p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {comparison.labelA} Score
              </p>
              <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                {comparison.resultA.overallScore} / 100
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {comparison.labelB} Score
              </p>
              <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                {comparison.resultB.overallScore} / 100
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Change (B vs A)
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-4">
                {renderDelta(comparison.scoreDelta, 'pts')}
                {renderDelta(comparison.keywordDelta, 'kw')}
              </div>
            </div>
          </div>

          {/* Chart */}
          <section className="rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Category Comparison (%)
            </h2>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 16, bottom: 4, left: 0 }}>
                  <CartesianGrid
                    vertical={false}
                    stroke={isDark ? '#1e293b' : '#e2e8f0'}
                    strokeDasharray="3 3"
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: isDark ? '#cbd5e1' : '#334155', fontSize: 12 }}
                    axisLine={{ stroke: isDark ? '#334155' : '#cbd5e1' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tickFormatter={(v) => `${v}%`}
                    tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? '#0f172a' : '#ffffff',
                      borderColor: isDark ? '#334155' : '#e2e8f0',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: isDark ? '#e2e8f0' : '#0f172a',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar
                    dataKey={comparison.labelA}
                    fill={isDark ? '#64748b' : '#94a3b8'}
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey={comparison.labelB}
                    fill={isDark ? '#60a5fa' : '#1d4ed8'}
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Keyword Deltas */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                Newly Matched ({comparison.newlyMatchedKeywords.length})
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {comparison.newlyMatchedKeywords.length > 0
                  ? comparison.newlyMatchedKeywords.join(', ')
                  : 'No additional keywords gained in Version B.'}
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-sm font-semibold text-red-700 dark:text-red-400">
                Removed / Lost ({comparison.lostKeywords.length})
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {comparison.lostKeywords.length > 0
                  ? comparison.lostKeywords.join(', ')
                  : 'No keywords lost compared to Version A.'}
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Still Missing ({comparison.stillMissingKeywords.length})
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {comparison.stillMissingKeywords.length > 0
                  ? comparison.stillMissingKeywords.join(', ')
                  : 'No remaining missing keywords.'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
