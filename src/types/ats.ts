export type CheckStatus = 'pass' | 'warning' | 'issue';

export type CategoryId =
  | 'skills'
  | 'keywords'
  | 'experience'
  | 'education'
  | 'formatting';

export type KeywordGroup = 'technical' | 'soft' | 'tool';

export type RequirementImportance = 'required' | 'preferred' | 'general';

export interface JobRequirements {
  rawText: string;
  requiredSkills: string[];
  preferredSkills: string[];
  softSkills: string[];
  tools: string[];
  minYearsExperience: number | null;
  experienceRequirements: string[];
  educationRequirements: string[];
}

export interface AuditCheck {
  id: string;
  category: CategoryId;
  title: string;
  status: CheckStatus;
  score: number;
  maxScore: number;
  summary: string;
  suggestion: string;
  evidence?: string[];
}

export interface KeywordMatch {
  term: string;
  group: KeywordGroup;
  importance: RequirementImportance;
  matched: boolean;
  countInResume: number;
  countInJd: number;
}

export interface CategoryScore {
  id: CategoryId;
  label: string;
  score: number; // earned points
  maxScore: number; // max possible points (sums to 100)
  percentage: number; // 0-100
  description: string;
  formulaExplanation: string;
  passedCount: number;
  warningCount: number;
  issueCount: number;
}

export interface SectionDetection {
  id: string;
  label: string;
  found: boolean;
  headingMatch?: string;
}

export interface ResumeMetrics {
  wordCount: number;
  lineCount: number;
  bulletCount: number;
  quantifiedBulletCount: number;
  strongVerbCount: number;
  weakPhraseCount: number;
  avgBulletWords: number;
  estimatedPages: number;
  detectedYearsExperience: number | null;
  hasEmail: boolean;
  hasPhone: boolean;
  hasLink: boolean;
}

export interface AnalysisResult {
  id: string;
  analyzedAt: string;
  resumeTitle: string;
  fileName?: string;
  pageCount?: number;
  hasJobDescription: boolean;
  overallScore: number;
  gradeLabel: 'Strong Match' | 'Good Foundation' | 'Needs Refinement' | 'Low Readiness';
  categories: CategoryScore[];
  checks: AuditCheck[];
  keywords: KeywordMatch[];
  matchedKeywordsCount: number;
  totalKeywordsCount: number;
  sections: SectionDetection[];
  metrics: ResumeMetrics;
  requirements: JobRequirements;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  rawResumeText: string;
  rawJobDescription: string;
}

export interface ComparisonResult {
  labelA: string;
  labelB: string;
  resultA: AnalysisResult;
  resultB: AnalysisResult;
  scoreDelta: number;
  categoryDeltas: Array<{
    id: CategoryId;
    label: string;
    scoreA: number;
    scoreB: number;
    maxScore: number;
    delta: number;
  }>;
  newlyMatchedKeywords: string[];
  lostKeywords: string[];
  stillMissingKeywords: string[];
  keywordDelta: number;
}

export interface AiBulletImprovement {
  original: string;
  improved: string;
  rationale: string;
  groundedIn: string;
}

export interface AiKeywordSuggestion {
  keyword: string;
  evidenceFromResume: string;
  suggestedPlacement: string;
  reason: string;
}

export interface AiUnsupportedGap {
  keyword: string;
  note: string;
}

export interface AiSuggestionResponse {
  model: string;
  summary: string;
  bulletImprovements: AiBulletImprovement[];
  supportedKeywordSuggestions: AiKeywordSuggestion[];
  unsupportedGaps: AiUnsupportedGap[];
}

export type ActiveView =
  | 'dashboard'
  | 'keywords'
  | 'assistant'
  | 'compare'
  | 'audit';

export interface UploadedResumeMeta {
  fileName: string;
  fileType: 'pdf' | 'docx' | 'text';
  pageCount?: number;
  sizeBytes: number;
  extractedAt: string;
}
