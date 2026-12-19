import { useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { AnalysisResult, CategoryId, CheckStatus } from '../types/ats';

interface ChecksViewProps {
  result: AnalysisResult | null;
  onGoToDashboard: () => void;
}

type StatusFilter = 'all' | CheckStatus;

export function ChecksView({ result, onGoToDashboard }: ChecksViewProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | CategoryId>('all');

  if (!result) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          No audit results yet
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
          Upload or paste your resume first to inspect itemized scoring rules,
          evidence, and formatting checks.
        </p>
        <button
          type="button"
          onClick={onGoToDashboard}
          className="mt-5 rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 transition-colors cursor-pointer"
        >
          Go to Analyzer
        </button>
      </div>
    );
  }

  const issueCount = result.checks.filter((c) => c.status === 'issue').length;
  const warningCount = result.checks.filter((c) => c.status === 'warning').length;
  const passCount = result.checks.filter((c) => c.status === 'pass').length;

  const filtered = result.checks.filter((check) => {
    if (statusFilter !== 'all' && check.status !== statusFilter) return false;
    if (categoryFilter !== 'all' && check.category !== categoryFilter) return false;
    return true;
  });

  const getCategoryLabel = (id: CategoryId) =>
    result.categories.find((c) => c.id === id)?.label ?? id;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Scoring Audit
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {result.resumeTitle} · {passCount} passed · {warningCount} warnings ·{' '}
            {issueCount} issues · Total: {result.overallScore}/100 pts
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'all' | CategoryId)}
            className="h-9 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="all">All categories</option>
            {result.categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label} ({cat.score}/{cat.maxScore})
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-slate-800">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'issue', label: `Issues (${issueCount})` },
                { id: 'warning', label: `Warnings (${warningCount})` },
                { id: 'pass', label: `Passed (${passCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
        {filtered.length > 0 ? (
          filtered.map((check) => {
            const statusMeta =
              check.status === 'pass'
                ? {
                    label: 'Pass',
                    icon: CheckCircle2,
                    color: 'text-emerald-700 dark:text-emerald-400',
                  }
                : check.status === 'warning'
                  ? {
                      label: 'Warning',
                      icon: AlertTriangle,
                      color: 'text-amber-700 dark:text-amber-400',
                    }
                  : {
                      label: 'Issue',
                      icon: AlertCircle,
                      color: 'text-red-700 dark:text-red-400',
                    };
            const StatusIcon = statusMeta.icon;

            return (
              <article key={check.id} className="p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${statusMeta.color}`}
                      >
                        <StatusIcon className="h-3.5 w-3.5" />
                        {statusMeta.label}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{getCategoryLabel(check.category)}</span>
                    </div>
                    <h2 className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
                      {check.title}
                    </h2>
                  </div>

                  <span className="font-mono text-sm font-medium text-slate-700 dark:text-slate-200 tabular-nums shrink-0">
                    {check.score} / {check.maxScore} pts
                  </span>
                </div>

                <p className="mt-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {check.summary}
                </p>

                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    Next step:{' '}
                  </span>
                  {check.suggestion}
                </p>

                {check.evidence && check.evidence.length > 0 && (
                  <ul className="mt-3 space-y-1 border-t border-slate-100 pt-3 font-mono text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
                    {check.evidence.map((item, idx) => (
                      <li key={idx} className="break-words">
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            );
          })
        ) : (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No checks match your current filter.
          </div>
        )}
      </div>
    </div>
  );
}
