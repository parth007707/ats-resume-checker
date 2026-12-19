import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { AnalysisResult, KeywordGroup } from '../types/ats';

interface KeywordsViewProps {
  result: AnalysisResult | null;
  onGoToDashboard: () => void;
}

type KeywordFilter = 'all' | 'missing' | 'matched';

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function HighlightedResume({
  text,
  terms,
}: {
  text: string;
  terms: string[];
}) {
  const parts = useMemo(() => {
    const cleanTerms = terms
      .map((t) => t.trim())
      .filter((t) => t.length >= 2)
      .sort((a, b) => b.length - a.length);
    if (cleanTerms.length === 0) return [{ text, match: false }];

    const pattern = cleanTerms.map(escapeRegExp).join('|');
    const regex = new RegExp(`(?<![a-z0-9])(${pattern})(?![a-z0-9])`, 'gi');

    const segments: Array<{ text: string; match: boolean }> = [];
    let lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(text)) !== null) {
      if (m.index > lastIndex) {
        segments.push({ text: text.slice(lastIndex, m.index), match: false });
      }
      segments.push({ text: m[0], match: true });
      lastIndex = m.index + m[0].length;
    }
    if (lastIndex < text.length) {
      segments.push({ text: text.slice(lastIndex), match: false });
    }
    return segments;
  }, [text, terms]);

  return (
    <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-slate-700 dark:text-slate-300">
      {parts.map((part, i) =>
        part.match ? (
          <mark
            key={i}
            className="rounded bg-emerald-100 px-0.5 font-medium text-emerald-900 dark:bg-emerald-900/60 dark:text-emerald-200"
          >
            {part.text}
          </mark>
        ) : (
          <span key={i}>{part.text}</span>
        )
      )}
    </pre>
  );
}

const GROUP_LABELS: Record<KeywordGroup, string> = {
  technical: 'Technical Skills',
  tool: 'Tools & Platforms',
  soft: 'Soft Skills',
};

export function KeywordsView({ result, onGoToDashboard }: KeywordsViewProps) {
  const [filter, setFilter] = useState<KeywordFilter>('all');
  const [groupFilter, setGroupFilter] = useState<'all' | KeywordGroup>('all');
  const [search, setSearch] = useState('');
  const [selectedTerm, setSelectedTerm] = useState<string | null>(null);
  const [highlightAllMatched, setHighlightAllMatched] = useState(true);

  if (!result) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          No resume loaded yet
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
          Upload or paste your resume in the Analyzer tab to view matched and
          missing keywords grouped by technical skills, tools, and soft skills.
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

  const missingCount = result.keywords.filter((k) => !k.matched).length;
  const matchedCount = result.keywords.filter((k) => k.matched).length;

  const filtered = result.keywords.filter((kw) => {
    if (filter === 'missing' && kw.matched) return false;
    if (filter === 'matched' && !kw.matched) return false;
    if (groupFilter !== 'all' && kw.group !== groupFilter) return false;
    if (search.trim() && !kw.term.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    return true;
  });

  const groupsToShow: KeywordGroup[] =
    groupFilter === 'all' ? ['technical', 'tool', 'soft'] : [groupFilter];

  const highlightTerms = selectedTerm
    ? [selectedTerm]
    : highlightAllMatched
      ? result.keywords.filter((k) => k.matched).map((k) => k.term)
      : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Keyword Gap Analysis
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {result.hasJobDescription
              ? `${matchedCount} matched and ${missingCount} missing keywords grouped by technical skills, tools, and soft skills.`
              : `No job description pasted. Showing ${matchedCount} recognized keywords found across your resume.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search keywords..."
              aria-label="Search keywords"
              className="h-9 rounded-md border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <select
            aria-label="Filter by keyword group"
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value as 'all' | KeywordGroup)}
            className="h-9 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="all">All groups</option>
            <option value="technical">Technical Skills</option>
            <option value="tool">Tools & Platforms</option>
            <option value="soft">Soft Skills</option>
          </select>

          <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-slate-800">
            {(
              [
                { id: 'all', label: `All (${result.keywords.length})` },
                { id: 'missing', label: `Missing (${missingCount})` },
                { id: 'matched', label: `Matched (${matchedCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === tab.id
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Grouped Tables */}
        <div className="lg:col-span-7 space-y-5">
          {groupsToShow.map((group) => {
            const rows = filtered.filter((kw) => kw.group === group);
            const totalMatched = result.keywords.filter((k) => k.group === group && k.matched).length;
            const totalInGroup = result.keywords.filter((k) => k.group === group).length;
            return (
              <section
                key={group}
                className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/60">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {GROUP_LABELS[group]}
                  </h2>
                  <span className="font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                    {totalMatched} / {totalInGroup} matched
                  </span>
                </div>

                {rows.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-100 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                        <tr>
                          <th className="px-4 py-2.5">Keyword</th>
                          <th className="px-4 py-2.5">Status</th>
                          <th className="px-4 py-2.5">Requirement</th>
                          <th className="px-4 py-2.5 text-right">Resume</th>
                          {result.hasJobDescription && (
                            <th className="px-4 py-2.5 text-right">JD</th>
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {rows.map((kw) => {
                          const isSelected = selectedTerm === kw.term;
                          return (
                            <tr
                              key={`${group}-${kw.term}`}
                              onClick={() => setSelectedTerm(isSelected ? null : kw.term)}
                              className={`cursor-pointer transition-colors ${
                                isSelected
                                  ? 'bg-blue-50/70 dark:bg-blue-950/40'
                                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                              }`}
                            >
                              <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-slate-100">
                                {kw.term}
                              </td>
                              <td
                                className={`px-4 py-2.5 text-xs font-medium ${
                                  kw.matched
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : 'text-red-700 dark:text-red-400'
                                }`}
                              >
                                {kw.matched ? 'Matched' : 'Missing'}
                              </td>
                              <td className="px-4 py-2.5 text-xs text-slate-600 dark:text-slate-400 capitalize">
                                {kw.importance}
                              </td>
                              <td className="px-4 py-2.5 text-right font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums">
                                {kw.countInResume}x
                              </td>
                              {result.hasJobDescription && (
                                <td className="px-4 py-2.5 text-right font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums">
                                  {kw.countInJd}x
                                </td>
                              )}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="px-4 py-5 text-xs text-slate-500 dark:text-slate-400">
                    No keywords in this group match your current filters.
                  </p>
                )}
              </section>
            );
          })}
        </div>

        {/* Highlighted Resume Text */}
        <div className="lg:col-span-5 rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {selectedTerm ? `Highlighting "${selectedTerm}"` : 'Resume Highlights'}
            </h2>
            <div className="flex items-center gap-3 text-xs">
              {selectedTerm ? (
                <button
                  type="button"
                  onClick={() => setSelectedTerm(null)}
                  className="font-medium text-blue-700 hover:text-blue-800 dark:text-blue-400 cursor-pointer"
                >
                  Show all matched
                </button>
              ) : (
                <label className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={highlightAllMatched}
                    onChange={(e) => setHighlightAllMatched(e.target.checked)}
                    className="rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                  />
                  Highlight matches
                </label>
              )}
            </div>
          </div>
          <div className="max-h-[640px] overflow-y-auto p-4">
            <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
              Click any keyword row to isolate it, or view all matched keywords
              highlighted in green.
            </p>
            <HighlightedResume text={result.rawResumeText} terms={highlightTerms} />
          </div>
        </div>
      </div>
    </div>
  );
}
