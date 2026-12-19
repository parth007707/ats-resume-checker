import { useState } from 'react';
import { Plus, RotateCcw, X } from 'lucide-react';
import type { JobRequirements } from '../types/ats';

interface JobRequirementsEditorProps {
  requirements: JobRequirements;
  onChange: (next: JobRequirements) => void;
  onReExtract: () => void;
}

type ListKey =
  | 'requiredSkills'
  | 'preferredSkills'
  | 'softSkills'
  | 'tools'
  | 'educationRequirements'
  | 'experienceRequirements';

interface GroupConfig {
  key: ListKey;
  label: string;
  placeholder: string;
}

const SKILL_GROUPS: GroupConfig[] = [
  { key: 'requiredSkills', label: 'Required Skills', placeholder: 'Add required skill...' },
  { key: 'preferredSkills', label: 'Preferred Skills', placeholder: 'Add preferred skill...' },
  { key: 'tools', label: 'Tools & Platforms', placeholder: 'Add tool...' },
  { key: 'softSkills', label: 'Soft Skills', placeholder: 'Add soft skill...' },
];

const TEXT_GROUPS: GroupConfig[] = [
  { key: 'experienceRequirements', label: 'Experience Requirements', placeholder: 'Add experience requirement...' },
  { key: 'educationRequirements', label: 'Education Requirements', placeholder: 'Add education requirement...' },
];

export function JobRequirementsEditor({
  requirements,
  onChange,
  onReExtract,
}: JobRequirementsEditorProps) {
  const [drafts, setDrafts] = useState<Partial<Record<ListKey, string>>>({});

  const addItem = (key: ListKey) => {
    const val = (drafts[key] ?? '').trim();
    if (!val) return;
    const current = requirements[key];
    if (current.some((item) => item.toLowerCase() === val.toLowerCase())) {
      setDrafts((prev) => ({ ...prev, [key]: '' }));
      return;
    }
    onChange({ ...requirements, [key]: [...current, val] });
    setDrafts((prev) => ({ ...prev, [key]: '' }));
  };

  const removeItem = (key: ListKey, index: number) => {
    onChange({
      ...requirements,
      [key]: requirements[key].filter((_, i) => i !== index),
    });
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Extracted Requirements
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Edit any item below to refine scoring against your actual role criteria.
          </p>
        </div>

        <button
          type="button"
          onClick={onReExtract}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Re-extract from JD
        </button>
      </div>

      <div className="p-5 space-y-5">
        {/* Minimum years control */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <label
            htmlFor="min-years-input"
            className="text-sm font-medium text-slate-800 dark:text-slate-200"
          >
            Minimum Years of Experience
          </label>
          <div className="flex items-center gap-2">
            <input
              id="min-years-input"
              type="number"
              min={0}
              max={25}
              value={requirements.minYearsExperience ?? ''}
              onChange={(e) => {
                const raw = e.target.value;
                const parsed = raw === '' ? null : Number.parseInt(raw, 10);
                onChange({
                  ...requirements,
                  minYearsExperience:
                    parsed !== null && Number.isFinite(parsed) && parsed >= 0
                      ? parsed
                      : null,
                });
              }}
              placeholder="Not specified"
              className="w-32 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-800 tabular-nums"
            />
            <span className="text-xs text-slate-500 dark:text-slate-400">yrs</span>
          </div>
        </div>

        {/* Skill / tool lists */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {SKILL_GROUPS.map((group) => {
            const items = requirements[group.key];
            return (
              <div key={group.key} className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>{group.label}</span>
                  <span className="font-mono text-slate-400 tabular-nums">
                    {items.length}
                  </span>
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={drafts[group.key] ?? ''}
                    onChange={(e) =>
                      setDrafts((prev) => ({ ...prev, [group.key]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addItem(group.key);
                      }
                    }}
                    placeholder={group.placeholder}
                    aria-label={group.placeholder}
                    className="min-w-0 flex-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-800"
                  />
                  <button
                    type="button"
                    onClick={() => addItem(group.key)}
                    aria-label={`Add to ${group.label}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 shrink-0 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                {items.length > 0 ? (
                  <ul className="divide-y divide-slate-100 rounded-md border border-slate-100 dark:divide-slate-800 dark:border-slate-800 max-h-40 overflow-y-auto">
                    {items.map((item, idx) => (
                      <li
                        key={`${group.key}-${item}`}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200"
                      >
                        <span className="truncate">{item}</span>
                        <button
                          type="button"
                          onClick={() => removeItem(group.key, idx)}
                          aria-label={`Remove ${item}`}
                          className="text-slate-400 hover:text-red-700 dark:hover:text-red-400 shrink-0 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-400 dark:text-slate-500">
                    None extracted yet.
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Experience & education lines */}
        <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
          {TEXT_GROUPS.map((group) => {
            const items = requirements[group.key];
            return (
              <div key={group.key} className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>{group.label}</span>
                  <span className="font-mono text-slate-400 tabular-nums">
                    {items.length}
                  </span>
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={drafts[group.key] ?? ''}
                    onChange={(e) =>
                      setDrafts((prev) => ({ ...prev, [group.key]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addItem(group.key);
                      }
                    }}
                    placeholder={group.placeholder}
                    aria-label={group.placeholder}
                    className="min-w-0 flex-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-800"
                  />
                  <button
                    type="button"
                    onClick={() => addItem(group.key)}
                    aria-label={`Add to ${group.label}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 shrink-0 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                {items.length > 0 && (
                  <ul className="divide-y divide-slate-100 rounded-md border border-slate-100 dark:divide-slate-800 dark:border-slate-800">
                    {items.map((item, idx) => (
                      <li
                        key={`${group.key}-${idx}`}
                        className="flex items-start justify-between gap-2 px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300"
                      >
                        <span className="leading-relaxed">{item}</span>
                        <button
                          type="button"
                          onClick={() => removeItem(group.key, idx)}
                          aria-label={`Remove requirement`}
                          className="mt-0.5 text-slate-400 hover:text-red-700 dark:hover:text-red-400 shrink-0 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
