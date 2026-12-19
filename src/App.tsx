import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Eye,
  EyeOff,
  FileText,
  Moon,
  Sun,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { analyzeJobDescription, scoreResume } from './core/atsEngine';
import { parseResumeFile } from './lib/fileParser';
import type {
  ActiveView,
  AiSuggestionResponse,
  JobRequirements,
  UploadedResumeMeta,
} from './types/ats';
import { Header } from './components/Header';
import { OverviewPanel } from './components/OverviewPanel';
import { JobRequirementsEditor } from './components/JobRequirementsEditor';
import { KeywordsView } from './components/KeywordsView';
import { AiAssistantView } from './components/AiAssistantView';
import { CompareView } from './components/CompareView';
import { ChecksView } from './components/ChecksView';

const THEME_STORAGE_KEY = 'ats_ui_theme';

function getInitialDarkMode(): boolean {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
  } catch {
    // Ignore storage errors.
  }
  return false;
}

const EMPTY_REQUIREMENTS: JobRequirements = {
  rawText: '',
  requiredSkills: [],
  preferredSkills: [],
  softSkills: [],
  tools: [],
  minYearsExperience: null,
  experienceRequirements: [],
  educationRequirements: [],
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function App() {
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [isDark, setIsDark] = useState<boolean>(getInitialDarkMode);

  // Resume state (strictly in-memory for privacy)
  const [resumeText, setResumeText] = useState('');
  const [uploadedMeta, setUploadedMeta] = useState<UploadedResumeMeta | null>(null);
  const [showResumePreview, setShowResumePreview] = useState(false);

  // Job description + editable extracted requirements
  const [jobDescription, setJobDescription] = useState('');
  const [requirements, setRequirements] = useState<JobRequirements>(EMPTY_REQUIREMENTS);
  const [requirementsEdited, setRequirementsEdited] = useState(false);
  const [showReqEditor, setShowReqEditor] = useState(false);

  // Gemini AI assistant state (in-memory only)
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [aiSuggestions, setAiSuggestions] = useState<AiSuggestionResponse | null>(null);

  // Upload status & errors
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors.
    }
  }, [isDark]);

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((res) => res.json())
      .then((data: { aiConfigured?: boolean }) => {
        if (active && typeof data.aiConfigured === 'boolean') {
          setAiConfigured(data.aiConfigured);
        }
      })
      .catch(() => {
        if (active) setAiConfigured(null);
      });
    return () => {
      active = false;
    };
  }, []);

  // Auto-extract job requirements when user pastes/edits JD (unless manually customized)
  useEffect(() => {
    if (requirementsEdited) return;
    if (!jobDescription.trim()) {
      setRequirements(EMPTY_REQUIREMENTS);
      return;
    }
    const timer = window.setTimeout(() => {
      const extracted = analyzeJobDescription(jobDescription);
      setRequirements(extracted);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [jobDescription, requirementsEdited]);

  // Compute deterministic ATS score whenever resume or requirements change
  const analysisResult = useMemo(() => {
    if (resumeText.trim().length < 30) return null;
    return scoreResume(resumeText, requirements, {
      fileName: uploadedMeta?.fileName,
      pageCount: uploadedMeta?.pageCount,
    });
  }, [resumeText, requirements, uploadedMeta]);

  const handleFile = async (file: File) => {
    setError(null);
    setIsParsing(true);
    try {
      const parsed = await parseResumeFile(file);
      setResumeText(parsed.text);
      setUploadedMeta({
        fileName: parsed.fileName,
        fileType: parsed.fileType,
        pageCount: parsed.pageCount,
        sizeBytes: parsed.sizeBytes,
        extractedAt: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      });
      setShowResumePreview(true);
      setAiSuggestions(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not read that file. Please try PDF, DOCX, or TXT.'
      );
    } finally {
      setIsParsing(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  const handleRemoveFile = () => {
    setUploadedMeta(null);
    setResumeText('');
    setShowResumePreview(false);
    setAiSuggestions(null);
    setError(null);
  };

  const handleResetSession = () => {
    setUploadedMeta(null);
    setResumeText('');
    setJobDescription('');
    setRequirements(EMPTY_REQUIREMENTS);
    setRequirementsEdited(false);
    setShowReqEditor(false);
    setShowResumePreview(false);
    setAiSuggestions(null);
    setError(null);
    setActiveView('dashboard');
  };

  const handleReExtractRequirements = () => {
    const extracted = analyzeJobDescription(jobDescription);
    setRequirements(extracted);
    setRequirementsEdited(false);
  };

  const handleApplyBulletEdit = (original: string, improved: string) => {
    const target = original.trim();
    if (!target || !resumeText.includes(target)) return;
    setResumeText((prev) => prev.replace(target, improved.trim()));
  };

  const resumeWordCount = resumeText.trim()
    ? resumeText.trim().split(/\s+/).length
    : 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f6f8] text-slate-900 dark:bg-[#0b1120] dark:text-slate-100">
      <Header
        activeView={activeView}
        onSelectView={setActiveView}
        onResetSession={handleResetSession}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {/* Workspace utility strip (theme toggle + privacy note) */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Session-only processing: resumes are analyzed in memory and never
            permanently stored or logged.
          </p>
          <button
            type="button"
            onClick={() => setIsDark((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isDark ? (
              <>
                <Sun className="h-3.5 w-3.5" />
                Light Mode
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" />
                Dark Mode
              </>
            )}
          </button>
        </div>

        {activeView === 'dashboard' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
                Analyze your resume against any role
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
                Upload a PDF, DOCX, or TXT file—or paste your resume text—and
                optionally paste a job description for transparent 100-point
                scoring and keyword gap analysis.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
              >
                <span>{error}</span>
                <button
                  type="button"
                  onClick={() => setError(null)}
                  aria-label="Dismiss error"
                  className="text-red-600 hover:text-red-800 dark:text-red-300 shrink-0 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Input Column */}
              <div className="lg:col-span-6 space-y-5">
                {/* Upload Zone / Active File Card */}
                {uploadedMeta ? (
                  <div className="rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 shrink-0">
                          <FileText className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {uploadedMeta.fileName}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {uploadedMeta.fileType.toUpperCase()} ·{' '}
                            {formatFileSize(uploadedMeta.sizeBytes)}
                            {uploadedMeta.pageCount
                              ? ` · ${uploadedMeta.pageCount} page(s)`
                              : ''}
                            {' · '}
                            {resumeWordCount} words
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setShowResumePreview((p) => !p)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
                        >
                          {showResumePreview ? (
                            <>
                              <EyeOff className="h-3.5 w-3.5" />
                              Hide Preview
                            </>
                          ) : (
                            <>
                              <Eye className="h-3.5 w-3.5" />
                              Preview
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={handleRemoveFile}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 dark:border-slate-700 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-red-950/40 cursor-pointer whitespace-nowrap"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>
                    {showResumePreview && (
                      <div className="max-h-56 overflow-y-auto border-t border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                        <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                          {resumeText}
                        </pre>
                      </div>
                    )}
                  </div>
                ) : (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        fileInputRef.current?.click();
                      }
                    }}
                    className={`flex flex-col items-center justify-center rounded-lg border border-dashed px-6 py-8 text-center transition-colors cursor-pointer ${
                      isDragging
                        ? 'border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/30'
                        : 'border-slate-300 bg-white hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void handleFile(file);
                        e.target.value = '';
                      }}
                    />
                    <Upload className="h-6 w-6 text-slate-500 dark:text-slate-400" />
                    <p className="mt-2.5 text-sm font-medium text-slate-900 dark:text-slate-100">
                      {isParsing
                        ? 'Extracting text from resume...'
                        : 'Drop your resume here, or click to browse'}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Supports PDF, DOCX, and TXT up to 10 MB
                    </p>
                  </div>
                )}

                {/* Resume Textarea */}
                <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor="resume-textarea"
                      className="text-sm font-semibold text-slate-900 dark:text-slate-100"
                    >
                      Resume Text
                    </label>
                    <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono tabular-nums">
                        {resumeWordCount} words
                      </span>
                      {resumeText && (
                        <button
                          type="button"
                          onClick={handleRemoveFile}
                          className="hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                  <textarea
                    id="resume-textarea"
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    placeholder="Upload a file above or paste your resume text here..."
                    rows={8}
                    className="mt-2.5 w-full resize-y rounded-md border border-slate-200 bg-slate-50/60 p-3 font-mono text-xs leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-200 dark:focus:bg-slate-900"
                  />
                </div>

                {/* Job Description Analyzer */}
                <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="jd-textarea"
                      className="text-sm font-semibold text-slate-900 dark:text-slate-100"
                    >
                      Job Description
                    </label>
                    <div className="flex items-center gap-3 text-xs">
                      {jobDescription.trim() && (
                        <button
                          type="button"
                          onClick={() => setShowReqEditor((prev) => !prev)}
                          className="font-medium text-blue-700 hover:text-blue-800 dark:text-blue-400 cursor-pointer whitespace-nowrap"
                        >
                          {showReqEditor ? 'Hide requirements' : 'Edit requirements'}
                        </button>
                      )}
                      {jobDescription && (
                        <button
                          type="button"
                          onClick={() => {
                            setJobDescription('');
                            setRequirements(EMPTY_REQUIREMENTS);
                            setRequirementsEdited(false);
                            setShowReqEditor(false);
                          }}
                          className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                  <textarea
                    id="jd-textarea"
                    value={jobDescription}
                    onChange={(e) => {
                      setJobDescription(e.target.value);
                      setRequirementsEdited(false);
                    }}
                    placeholder="Paste the job posting to extract required skills, preferred skills, experience, and education requirements..."
                    rows={7}
                    className="mt-2.5 w-full resize-y rounded-md border border-slate-200 bg-slate-50/60 p-3 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-200 dark:focus:bg-slate-900"
                  />

                  {jobDescription.trim().length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
                      <span>
                        Extracted: {requirements.requiredSkills.length} required ·{' '}
                        {requirements.preferredSkills.length} preferred ·{' '}
                        {requirements.tools.length} tools ·{' '}
                        {requirements.softSkills.length} soft
                        {requirements.minYearsExperience !== null
                          ? ` · ${requirements.minYearsExperience}+ yrs`
                          : ''}
                      </span>
                      {requirementsEdited && (
                        <span className="font-medium text-blue-700 dark:text-blue-400">
                          Customized
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {showReqEditor && (
                  <JobRequirementsEditor
                    requirements={requirements}
                    onChange={(next) => {
                      setRequirements(next);
                      setRequirementsEdited(true);
                    }}
                    onReExtract={handleReExtractRequirements}
                  />
                )}
              </div>

              {/* Right Results Column */}
              <div className="lg:col-span-6">
                {analysisResult ? (
                  <OverviewPanel
                    result={analysisResult}
                    aiSuggestions={aiSuggestions}
                    isDark={isDark}
                    onNavigate={setActiveView}
                  />
                ) : (
                  <div className="rounded-lg border border-slate-200 bg-white p-8 sm:p-10 dark:border-slate-800 dark:bg-slate-900">
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                      Waiting for your resume
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      Upload a PDF, DOCX, or TXT file—or paste at least 30
                      characters of resume text—to generate your live score
                      breakdown, category charts, keyword gaps, and PDF report.
                    </p>
                    <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-100 pt-6 text-xs dark:border-slate-800">
                      <div>
                        <dt className="font-semibold text-slate-900 dark:text-slate-200">
                          Skills (25 pts)
                        </dt>
                        <dd className="mt-0.5 text-slate-500 dark:text-slate-400">
                          Matches required and preferred skills plus Skills heading.
                        </dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-slate-900 dark:text-slate-200">
                          Keywords (25 pts)
                        </dt>
                        <dd className="mt-0.5 text-slate-500 dark:text-slate-400">
                          Technical skills, tools/platforms, and soft skills coverage.
                        </dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-slate-900 dark:text-slate-200">
                          Experience (20 pts)
                        </dt>
                        <dd className="mt-0.5 text-slate-500 dark:text-slate-400">
                          Role history, years match, quantified metrics, action verbs.
                        </dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-slate-900 dark:text-slate-200">
                          Education (10 pts) &amp; Formatting (20 pts)
                        </dt>
                        <dd className="mt-0.5 text-slate-500 dark:text-slate-400">
                          Degree alignment, contact header, length, dates, parsing hygiene.
                        </dd>
                      </div>
                    </dl>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeView === 'keywords' && (
          <KeywordsView
            result={analysisResult}
            onGoToDashboard={() => setActiveView('dashboard')}
          />
        )}

        {activeView === 'assistant' && (
          <AiAssistantView
            result={analysisResult}
            resumeText={resumeText}
            jobDescription={jobDescription}
            aiConfigured={aiConfigured}
            suggestions={aiSuggestions}
            onSuggestionsChange={setAiSuggestions}
            onApplyBulletEdit={handleApplyBulletEdit}
            onGoToDashboard={() => setActiveView('dashboard')}
          />
        )}

        {activeView === 'compare' && (
          <CompareView
            initialResumeA={resumeText}
            initialLabelA={uploadedMeta?.fileName || 'Version A'}
            requirements={requirements}
            jobDescription={jobDescription}
            isDark={isDark}
          />
        )}

        {activeView === 'audit' && (
          <ChecksView
            result={analysisResult}
            onGoToDashboard={() => setActiveView('dashboard')}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-slate-500 dark:text-slate-400 sm:px-6 lg:px-8">
          <span>ATS Resume Checker</span>
          <span>
            No resumes are saved permanently. AI requests run statelessly on the
            server.
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
