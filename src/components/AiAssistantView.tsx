import { useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import type { AiSuggestionResponse, AnalysisResult } from '../types/ats';

interface AiAssistantViewProps {
  result: AnalysisResult | null;
  resumeText: string;
  jobDescription: string;
  aiConfigured: boolean | null;
  suggestions: AiSuggestionResponse | null;
  onSuggestionsChange: (next: AiSuggestionResponse | null) => void;
  onApplyBulletEdit: (original: string, improved: string) => void;
  onGoToDashboard: () => void;
}

export function AiAssistantView({
  result,
  resumeText,
  jobDescription,
  aiConfigured,
  suggestions,
  onSuggestionsChange,
  onApplyBulletEdit,
  onGoToDashboard,
}: AiAssistantViewProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [appliedIndices, setAppliedIndices] = useState<Set<number>>(new Set());
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  if (!result || resumeText.trim().length < 40) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Load a resume to use AI Coach
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
          Upload or paste your resume in the Analyzer tab first. Gemini will
          suggest grounded bullet-point improvements and highlight only keywords
          supported by your existing experience.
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

  const requestSuggestions = async () => {
    setLoading(true);
    setError(null);
    setAppliedIndices(new Set());
    try {
      const missingKeywords = result.keywords
        .filter((k) => !k.matched)
        .map((k) => k.term);

      const res = await fetch('/api/assistant/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeText,
          jobDescription,
          missingKeywords,
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as Partial<AiSuggestionResponse> & {
        error?: string;
      };

      if (!res.ok) {
        setError(
          payload.error ??
            'Could not generate suggestions right now. Please try again.'
        );
        return;
      }

      onSuggestionsChange({
        model: payload.model ?? 'gemini-helium',
        summary: payload.summary ?? '',
        bulletImprovements: Array.isArray(payload.bulletImprovements)
          ? payload.bulletImprovements
          : [],
        supportedKeywordSuggestions: Array.isArray(
          payload.supportedKeywordSuggestions
        )
          ? payload.supportedKeywordSuggestions
          : [],
        unsupportedGaps: Array.isArray(payload.unsupportedGaps)
          ? payload.unsupportedGaps
          : [],
      });
    } catch {
      setError('Network error reaching the backend assistant endpoint.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyImproved = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      window.setTimeout(() => setCopiedIdx(null), 1600);
    } catch {
      // Clipboard unavailable.
    }
  };

  const handleApply = (original: string, improved: string, idx: number) => {
    onApplyBulletEdit(original, improved);
    setAppliedIndices((prev) => new Set(prev).add(idx));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            AI Resume Assistant
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Powered by Gemini on the server with strict anti-fabrication rules.
            Suggestions only improve wording and surface skills evidenced in
            your actual resume.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void requestSuggestions()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <RefreshCw className="h-4 w-4" />
              {suggestions ? 'Refresh Suggestions' : 'Generate Suggestions'}
            </>
          )}
        </button>
      </div>

      {aiConfigured === false && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <code>GEMINI_API_KEY</code> is not configured on the server yet. Add
            your key in <strong>Settings &gt; Secrets</strong> to enable live
            Gemini suggestions. All scoring, keyword gap analysis, comparison,
            and PDF export work independently.
          </p>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {loading && (
        <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
          <div className="h-20 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
          <div className="h-20 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
        </div>
      )}

      {!loading && !suggestions && !error && (
        <div className="rounded-lg border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            What Gemini will review
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300 list-disc list-inside">
            <li>
              <strong>Before &amp; After Bullet Edits:</strong> tightens phrasing
              and action verbs on real bullets quoted from your resume without
              inventing numbers or roles.
            </li>
            <li>
              <strong>Supported Keyword Recommendations:</strong> suggests missing
              job-description terms only when your resume already contains
              supporting evidence.
            </li>
            <li>
              <strong>Honest Gap Flags:</strong> clearly separates job
              requirements you have not demonstrated so you can evaluate fit
              truthfully.
            </li>
          </ul>
          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            Requests run statelessly through the backend (<code>store: false</code>)
            and your resume text is never logged or persisted.
          </p>
        </div>
      )}

      {!loading && suggestions && (
        <div className="space-y-6">
          {/* Executive Summary */}
          {suggestions.summary && (
            <section className="rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Editorial Summary
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {suggestions.summary}
              </p>
            </section>
          )}

          {/* Before & After Preview */}
          <section className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Before &amp; After Bullet Improvements
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Apply any revision to update your in-memory resume and immediately
                recalculate your ATS score.
              </p>
            </div>

            {suggestions.bulletImprovements.length > 0 ? (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {suggestions.bulletImprovements.map((item, idx) => {
                  const applied = appliedIndices.has(idx);
                  const canApply = resumeText.includes(item.original.trim());
                  return (
                    <article key={idx} className="p-6 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="rounded-md border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
                          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            Before (Original)
                          </p>
                          <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                            {item.original}
                          </p>
                        </div>

                        <div className="rounded-md border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
                          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                            After (Suggested)
                          </p>
                          <p className="mt-1.5 text-sm leading-relaxed text-slate-900 dark:text-slate-100">
                            {item.improved}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600 dark:text-slate-400">
                        <div className="space-y-0.5 max-w-2xl">
                          <p>
                            <span className="font-medium text-slate-800 dark:text-slate-200">
                              Why:{' '}
                            </span>
                            {item.rationale}
                          </p>
                          <p>
                            <span className="font-medium text-slate-800 dark:text-slate-200">
                              Grounded in:{' '}
                            </span>
                            {item.groundedIn}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => void handleCopyImproved(item.improved, idx)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
                          >
                            {copiedIdx === idx ? (
                              <Check className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                            {copiedIdx === idx ? 'Copied' : 'Copy'}
                          </button>

                          <button
                            type="button"
                            disabled={applied || !canApply}
                            onClick={() => handleApply(item.original, item.improved, idx)}
                            className="inline-flex items-center gap-1 rounded-md bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500 cursor-pointer whitespace-nowrap"
                          >
                            {applied ? 'Applied' : canApply ? 'Apply Edit' : 'Copy Manually'}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <p className="p-6 text-sm text-slate-500 dark:text-slate-400">
                No bullet rewrites were returned for this resume.
              </p>
            )}
          </section>

          {/* Supported Keywords vs Unsupported Gaps */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <div className="border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
                <h2 className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                  Supported Keyword Recommendations
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Backed by facts already present in your resume.
                </p>
              </div>
              {suggestions.supportedKeywordSuggestions.length > 0 ? (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {suggestions.supportedKeywordSuggestions.map((kw, idx) => (
                    <li key={idx} className="p-4 space-y-1 text-xs">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {kw.keyword}
                      </p>
                      <p className="text-slate-600 dark:text-slate-300">
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          Evidence:{' '}
                        </span>
                        {kw.evidenceFromResume}
                      </p>
                      <p className="text-slate-600 dark:text-slate-300">
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          Placement:{' '}
                        </span>
                        {kw.suggestedPlacement} — {kw.reason}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="p-5 text-xs text-slate-500 dark:text-slate-400">
                  No additional unsupported keyword swaps were recommended.
                </p>
              )}
            </section>

            <section className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <div className="border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Unverified Job Requirements
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Not evidenced in your resume—do not add unless you genuinely have them.
                </p>
              </div>
              {suggestions.unsupportedGaps.length > 0 ? (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {suggestions.unsupportedGaps.map((gap, idx) => (
                    <li key={idx} className="p-4 text-xs space-y-0.5">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {gap.keyword}
                      </p>
                      <p className="text-slate-600 dark:text-slate-400">
                        {gap.note}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="p-5 text-xs text-slate-500 dark:text-slate-400">
                  No unverified gaps flagged.
                </p>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
