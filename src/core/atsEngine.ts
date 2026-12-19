import type {
  AnalysisResult,
  AuditCheck,
  CategoryId,
  CategoryScore,
  CheckStatus,
  ComparisonResult,
  JobRequirements,
  KeywordGroup,
  KeywordMatch,
  RequirementImportance,
  ResumeMetrics,
  SectionDetection,
} from '../types/ats';

export type {
  AnalysisResult,
  AuditCheck,
  CategoryId,
  CategoryScore,
  CheckStatus,
  ComparisonResult,
  JobRequirements,
  KeywordGroup,
  KeywordMatch,
  RequirementImportance,
  ResumeMetrics,
  SectionDetection,
};

interface SkillCatalogEntry {
  term: string;
  label: string;
  group: KeywordGroup;
  aliases?: string[];
}

const SKILL_CATALOG: SkillCatalogEntry[] = [
  // Technical Skills (Languages, Frameworks, Architecture, Core CS, Data)
  { term: 'javascript', label: 'JavaScript', group: 'technical', aliases: ['ecmascript', 'es6'] },
  { term: 'typescript', label: 'TypeScript', group: 'technical' },
  { term: 'python', label: 'Python', group: 'technical' },
  { term: 'java', label: 'Java', group: 'technical' },
  { term: 'c++', label: 'C++', group: 'technical' },
  { term: 'c#', label: 'C#', group: 'technical' },
  { term: 'golang', label: 'Go', group: 'technical', aliases: ['go language'] },
  { term: 'rust', label: 'Rust', group: 'technical' },
  { term: 'ruby', label: 'Ruby', group: 'technical' },
  { term: 'php', label: 'PHP', group: 'technical' },
  { term: 'swift', label: 'Swift', group: 'technical' },
  { term: 'kotlin', label: 'Kotlin', group: 'technical' },
  { term: 'scala', label: 'Scala', group: 'technical' },
  { term: 'sql', label: 'SQL', group: 'technical' },
  { term: 'nosql', label: 'NoSQL', group: 'technical' },
  { term: 'html', label: 'HTML5', group: 'technical', aliases: ['html5'] },
  { term: 'css', label: 'CSS3', group: 'technical', aliases: ['css3'] },
  { term: 'sass', label: 'Sass', group: 'technical', aliases: ['scss'] },
  { term: 'react', label: 'React', group: 'technical', aliases: ['react.js', 'reactjs'] },
  { term: 'next.js', label: 'Next.js', group: 'technical', aliases: ['nextjs'] },
  { term: 'vue', label: 'Vue.js', group: 'technical', aliases: ['vue.js', 'vuejs'] },
  { term: 'angular', label: 'Angular', group: 'technical' },
  { term: 'svelte', label: 'Svelte', group: 'technical' },
  { term: 'node.js', label: 'Node.js', group: 'technical', aliases: ['nodejs'] },
  { term: 'express', label: 'Express', group: 'technical', aliases: ['express.js'] },
  { term: 'nestjs', label: 'NestJS', group: 'technical' },
  { term: 'django', label: 'Django', group: 'technical' },
  { term: 'flask', label: 'Flask', group: 'technical' },
  { term: 'fastapi', label: 'FastAPI', group: 'technical' },
  { term: 'spring boot', label: 'Spring Boot', group: 'technical' },
  { term: 'ruby on rails', label: 'Ruby on Rails', group: 'technical', aliases: ['rails'] },
  { term: 'tailwind css', label: 'Tailwind CSS', group: 'technical', aliases: ['tailwindcss'] },
  { term: 'graphql', label: 'GraphQL', group: 'technical' },
  { term: 'rest api', label: 'REST APIs', group: 'technical', aliases: ['rest apis', 'restful'] },
  { term: 'grpc', label: 'gRPC', group: 'technical' },
  { term: 'websocket', label: 'WebSockets', group: 'technical', aliases: ['websockets'] },
  { term: 'microservices', label: 'Microservices', group: 'technical' },
  { term: 'serverless', label: 'Serverless', group: 'technical' },
  { term: 'state management', label: 'State Management', group: 'technical' },
  { term: 'accessibility', label: 'Accessibility (WCAG)', group: 'technical', aliases: ['wcag', 'a11y'] },
  { term: 'web performance', label: 'Web Performance', group: 'technical', aliases: ['core web vitals'] },
  { term: 'design system', label: 'Design Systems', group: 'technical', aliases: ['design systems'] },
  { term: 'ci/cd', label: 'CI/CD', group: 'technical' },
  { term: 'tdd', label: 'TDD', group: 'technical', aliases: ['test-driven development'] },
  { term: 'automated testing', label: 'Automated Testing', group: 'technical', aliases: ['unit testing', 'end-to-end testing'] },
  { term: 'machine learning', label: 'Machine Learning', group: 'technical', aliases: ['ml'] },
  { term: 'deep learning', label: 'Deep Learning', group: 'technical' },
  { term: 'nlp', label: 'NLP', group: 'technical', aliases: ['natural language processing'] },
  { term: 'llm', label: 'LLMs', group: 'technical', aliases: ['llms', 'large language models'] },
  { term: 'data analysis', label: 'Data Analysis', group: 'technical', aliases: ['analytics'] },
  { term: 'data engineering', label: 'Data Engineering', group: 'technical', aliases: ['etl', 'data pipelines'] },
  { term: 'a/b testing', label: 'A/B Testing', group: 'technical', aliases: ['experimentation'] },
  { term: 'seo', label: 'SEO', group: 'technical' },
  { term: 'security', label: 'Application Security', group: 'technical', aliases: ['oauth', 'jwt', 'rbac', 'soc 2'] },
  { term: 'react native', label: 'React Native', group: 'technical' },
  { term: 'flutter', label: 'Flutter', group: 'technical' },
  { term: 'ios', label: 'iOS', group: 'technical' },
  { term: 'android', label: 'Android', group: 'technical' },
  { term: 'product management', label: 'Product Management', group: 'technical' },
  { term: 'agile', label: 'Agile', group: 'technical', aliases: ['scrum', 'kanban'] },
  { term: 'financial modeling', label: 'Financial Modeling', group: 'technical' },
  { term: 'budgeting', label: 'Budgeting', group: 'technical', aliases: ['forecasting'] },
  { term: 'system design', label: 'System Design', group: 'technical', aliases: ['software architecture'] },
  { term: 'distributed systems', label: 'Distributed Systems', group: 'technical' },

  // Tools & Platforms
  { term: 'postgresql', label: 'PostgreSQL', group: 'tool', aliases: ['postgres'] },
  { term: 'mysql', label: 'MySQL', group: 'tool' },
  { term: 'mongodb', label: 'MongoDB', group: 'tool' },
  { term: 'redis', label: 'Redis', group: 'tool' },
  { term: 'elasticsearch', label: 'Elasticsearch', group: 'tool' },
  { term: 'dynamodb', label: 'DynamoDB', group: 'tool' },
  { term: 'sqlite', label: 'SQLite', group: 'tool' },
  { term: 'firebase', label: 'Firebase', group: 'tool', aliases: ['firestore'] },
  { term: 'supabase', label: 'Supabase', group: 'tool' },
  { term: 'prisma', label: 'Prisma', group: 'tool' },
  { term: 'drizzle', label: 'Drizzle', group: 'tool' },
  { term: 'aws', label: 'AWS', group: 'tool', aliases: ['amazon web services', 's3', 'ec2', 'ecs', 'cloudfront', 'lambda'] },
  { term: 'gcp', label: 'Google Cloud (GCP)', group: 'tool', aliases: ['google cloud'] },
  { term: 'azure', label: 'Azure', group: 'tool', aliases: ['microsoft azure'] },
  { term: 'docker', label: 'Docker', group: 'tool' },
  { term: 'kubernetes', label: 'Kubernetes', group: 'tool', aliases: ['k8s'] },
  { term: 'terraform', label: 'Terraform', group: 'tool' },
  { term: 'ansible', label: 'Ansible', group: 'tool' },
  { term: 'github actions', label: 'GitHub Actions', group: 'tool' },
  { term: 'gitlab ci', label: 'GitLab CI', group: 'tool' },
  { term: 'jenkins', label: 'Jenkins', group: 'tool' },
  { term: 'circleci', label: 'CircleCI', group: 'tool' },
  { term: 'git', label: 'Git', group: 'tool', aliases: ['github', 'gitlab'] },
  { term: 'linux', label: 'Linux', group: 'tool' },
  { term: 'nginx', label: 'Nginx', group: 'tool' },
  { term: 'webpack', label: 'Webpack', group: 'tool' },
  { term: 'vite', label: 'Vite', group: 'tool' },
  { term: 'redux', label: 'Redux', group: 'tool' },
  { term: 'playwright', label: 'Playwright', group: 'tool' },
  { term: 'cypress', label: 'Cypress', group: 'tool' },
  { term: 'jest', label: 'Jest', group: 'tool' },
  { term: 'vitest', label: 'Vitest', group: 'tool' },
  { term: 'pytest', label: 'Pytest', group: 'tool' },
  { term: 'selenium', label: 'Selenium', group: 'tool' },
  { term: 'jira', label: 'Jira', group: 'tool', aliases: ['confluence', 'linear'] },
  { term: 'figma', label: 'Figma', group: 'tool' },
  { term: 'datadog', label: 'Datadog', group: 'tool' },
  { term: 'sentry', label: 'Sentry', group: 'tool' },
  { term: 'opentelemetry', label: 'OpenTelemetry', group: 'tool' },
  { term: 'prometheus', label: 'Prometheus', group: 'tool' },
  { term: 'grafana', label: 'Grafana', group: 'tool' },
  { term: 'kafka', label: 'Kafka', group: 'tool' },
  { term: 'rabbitmq', label: 'RabbitMQ', group: 'tool' },
  { term: 'spark', label: 'Apache Spark', group: 'tool', aliases: ['apache spark'] },
  { term: 'airflow', label: 'Airflow', group: 'tool' },
  { term: 'dbt', label: 'dbt', group: 'tool' },
  { term: 'snowflake', label: 'Snowflake', group: 'tool' },
  { term: 'bigquery', label: 'BigQuery', group: 'tool' },
  { term: 'tableau', label: 'Tableau', group: 'tool' },
  { term: 'power bi', label: 'Power BI', group: 'tool' },
  { term: 'looker', label: 'Looker', group: 'tool' },
  { term: 'excel', label: 'Excel', group: 'tool' },
  { term: 'pandas', label: 'Pandas', group: 'tool' },
  { term: 'numpy', label: 'NumPy', group: 'tool' },
  { term: 'scikit-learn', label: 'scikit-learn', group: 'tool' },
  { term: 'tensorflow', label: 'TensorFlow', group: 'tool' },
  { term: 'pytorch', label: 'PyTorch', group: 'tool' },
  { term: 'salesforce', label: 'Salesforce', group: 'tool' },
  { term: 'hubspot', label: 'HubSpot', group: 'tool' },
  { term: 'stripe', label: 'Stripe', group: 'tool' },

  // Soft Skills
  { term: 'communication', label: 'Communication', group: 'soft', aliases: ['written communication', 'verbal communication'] },
  { term: 'collaboration', label: 'Collaboration', group: 'soft', aliases: ['collaborate', 'collaborated', 'cross-functional'] },
  { term: 'leadership', label: 'Leadership', group: 'soft', aliases: ['led a team', 'team leadership'] },
  { term: 'mentoring', label: 'Mentoring', group: 'soft', aliases: ['mentor', 'mentored', 'coaching'] },
  { term: 'problem solving', label: 'Problem Solving', group: 'soft', aliases: ['problem-solving', 'troubleshooting'] },
  { term: 'ownership', label: 'Ownership', group: 'soft', aliases: ['accountability'] },
  { term: 'stakeholder management', label: 'Stakeholder Management', group: 'soft', aliases: ['stakeholders'] },
  { term: 'project management', label: 'Project Management', group: 'soft', aliases: ['planning', 'prioritization'] },
  { term: 'adaptability', label: 'Adaptability', group: 'soft', aliases: ['flexible'] },
  { term: 'time management', label: 'Time Management', group: 'soft' },
  { term: 'attention to detail', label: 'Attention to Detail', group: 'soft' },
  { term: 'code reviews', label: 'Code Reviews', group: 'soft', aliases: ['code review', 'peer review'] },
  { term: 'strategic thinking', label: 'Strategic Thinking', group: 'soft', aliases: ['strategy'] },
  { term: 'presentation', label: 'Presentation Skills', group: 'soft', aliases: ['presentations', 'public speaking'] },
  { term: 'negotiation', label: 'Negotiation', group: 'soft' },
];

const STRONG_ACTION_VERBS = [
  'accelerated', 'achieved', 'architected', 'automated', 'built', 'championed',
  'collaborated', 'consolidated', 'created', 'cut', 'decreased', 'delivered',
  'deployed', 'designed', 'developed', 'directed', 'drove', 'eliminated', 'enabled',
  'engineered', 'established', 'exceeded', 'executed', 'expanded', 'expedited',
  'generated', 'grew', 'implemented', 'improved', 'increased', 'initiated',
  'integrated', 'introduced', 'launched', 'led', 'lowered', 'managed', 'mentored',
  'migrated', 'modernized', 'negotiated', 'optimized', 'orchestrated', 'overhauled',
  'partnered', 'pioneered', 'produced', 'published', 'rebuilt', 'reduced', 'refactored',
  'reengineered', 'resolved', 'revamped', 'scaled', 'shipped', 'simplified',
  'spearheaded', 'standardized', 'streamlined', 'strengthened', 'transformed',
  'upgraded', 'validated',
];

const WEAK_PHRASES = [
  'responsible for',
  'helped with',
  'helping with',
  'assisted in',
  'assisted with',
  'worked on',
  'duties included',
  'tasked with',
  'in charge of',
  'involved in',
  'participated in',
];

const CLICHE_WORDS = [
  'synergy',
  'rockstar',
  'ninja',
  'guru',
  'wizard',
  'go-getter',
  'hardworking',
  'team player',
  'detail-oriented',
  'self-starter',
  'think outside the box',
  'results-driven',
  'dynamic individual',
];

const SECTION_PATTERNS: Array<{ id: string; label: string; regex: RegExp }> = [
  {
    id: 'summary',
    label: 'Summary / Profile',
    regex: /^(?:professional\s+summary|executive\s+summary|summary|profile|objective|about\s+me|career\s+summary)\s*:?$/i,
  },
  {
    id: 'experience',
    label: 'Work Experience',
    regex: /^(?:work\s+experience|professional\s+experience|experience|employment\s+history|career\s+history|relevant\s+experience)\s*:?$/i,
  },
  {
    id: 'education',
    label: 'Education',
    regex: /^(?:education|academic\s+background|academics|education\s+&\s+training)\s*:?$/i,
  },
  {
    id: 'skills',
    label: 'Skills',
    regex: /^(?:technical\s+skills|core\s+competencies|skills|key\s+skills|skills\s+&\s+technologies|technologies|tools\s+&\s+technologies)\s*:?$/i,
  },
  {
    id: 'projects',
    label: 'Projects',
    regex: /^(?:projects|selected\s+projects|key\s+projects|open\s+source|personal\s+projects)\s*:?$/i,
  },
  {
    id: 'certifications',
    label: 'Certifications',
    regex: /^(?:certifications|certificates|licenses\s+&\s+certifications|awards|honors|publications)\s*:?$/i,
  },
];

const DEGREE_PATTERNS: Array<{ level: number; label: string; regex: RegExp }> = [
  { level: 4, label: 'PhD / Doctorate', regex: /\b(?:ph\.?\s?d\.?|doctorate|doctor\s+of\s+philosophy)\b/i },
  { level: 3, label: "Master's degree", regex: /\b(?:m\.?\s?s\.?|m\.?\s?sc\.?|mba|master(?:'s|\s+of|\s+in)?|m\.?\s?eng\.?|m\.?\s?tech\.?)\b/i },
  { level: 2, label: "Bachelor's degree", regex: /\b(?:b\.?\s?s\.?|b\.?\s?a\.?|b\.?\s?sc\.?|b\.?\s?tech\.?|b\.?\s?eng\.?|bachelor(?:'s|\s+of|\s+in)?)\b/i },
  { level: 1, label: "Associate's degree", regex: /\b(?:a\.?\s?s\.?|a\.?\s?a\.?|associate(?:'s|\s+of|\s+in)?)\b/i },
];

const PREFERRED_LINE_REGEX = /\b(?:preferred|nice to have|bonus|strong plus|a plus|desired|optional|ideally|plus if)\b/i;
const EDUCATION_LINE_REGEX = /\b(?:bachelor|master|phd|doctorate|mba|b\.?s\.?|m\.?s\.?|b\.?a\.?|b\.?tech|degree|university|diploma|equivalent\s+experience|certification)\b/i;
const EXPERIENCE_LINE_REGEX = /\b(?:\d+\+?\s*(?:to\s*\d+\s*)?years?|experience\s+(?:in|with|building|leading|managing)|proven\s+track\s+record)\b/i;

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function countVariantMatches(haystackLower: string, term: string): number {
  const escaped = escapeRegex(term.toLowerCase());
  const regex = new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, 'g');
  const matches = haystackLower.match(regex);
  return matches ? matches.length : 0;
}

function countEntryMatches(haystackLower: string, entry: SkillCatalogEntry): number {
  let total = countVariantMatches(haystackLower, entry.term);
  total += countVariantMatches(haystackLower, entry.label);
  if (entry.aliases) {
    const seen = new Set([entry.term.toLowerCase(), entry.label.toLowerCase()]);
    for (const alias of entry.aliases) {
      const lower = alias.toLowerCase();
      if (seen.has(lower)) continue;
      seen.add(lower);
      total += countVariantMatches(haystackLower, alias);
    }
  }
  return total;
}

function lookupEntryByLabel(label: string): SkillCatalogEntry | undefined {
  const lower = label.trim().toLowerCase();
  return SKILL_CATALOG.find(
    (entry) =>
      entry.label.toLowerCase() === lower ||
      entry.term.toLowerCase() === lower ||
      (entry.aliases?.some((a) => a.toLowerCase() === lower) ?? false)
  );
}

function countSkillLabelInText(haystackLower: string, label: string): number {
  const entry = lookupEntryByLabel(label);
  if (entry) return countEntryMatches(haystackLower, entry);
  return countVariantMatches(haystackLower, label);
}

function inferKeywordGroup(label: string): KeywordGroup {
  const entry = lookupEntryByLabel(label);
  if (entry) return entry.group;
  const lower = label.toLowerCase();
  if (
    /(?:communication|leadership|collaboration|mentor|problem|ownership|stakeholder|teamwork|adapt|detail|time management|negotiation)/.test(
      lower
    )
  ) {
    return 'soft';
  }
  if (
    /(?:aws|gcp|azure|docker|kubernetes|jira|figma|excel|sql|git|sentry|datadog|tableau|looker|salesforce|hubspot|slack|notion)/.test(
      lower
    )
  ) {
    return 'tool';
  }
  return 'technical';
}

function dedupeStrings(values: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const val of values) {
    const cleaned = val.trim();
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(cleaned);
  }
  return out;
}

function extractBullets(lines: string[]): string[] {
  const bullets: string[] = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (/^(?:[-•*▪◦▸►‣–—]|\d+[.)])\s+/.test(line)) {
      const cleaned = line.replace(/^(?:[-•*▪◦▸►‣–—]|\d+[.)])\s+/, '').trim();
      if (cleaned.length >= 12) bullets.push(cleaned);
    }
  }
  return bullets;
}

function detectTitle(resumeText: string, fileName?: string): string {
  const firstLine = resumeText
    .split('\n')
    .map((l) => l.trim())
    .find((l) => l.length > 1 && l.length < 60);
  if (firstLine && !firstLine.includes('@') && !/\d{3}/.test(firstLine)) {
    return firstLine;
  }
  if (fileName) {
    return fileName.replace(/\.(pdf|docx|txt|md)$/i, '');
  }
  return 'Untitled Resume';
}

function extractMinYearsFromText(text: string): number | null {
  const matches = Array.from(
    text.matchAll(/\b(\d{1,2})\s*(?:\+|plus|\s*-\s*\d{1,2}|\s*to\s*\d{1,2})?\s*years?(?:\s+of)?(?:\s+\w+){0,3}\s+experience\b/gi)
  );
  if (matches.length === 0) return null;
  const nums = matches
    .map((m) => Number.parseInt(m[1], 10))
    .filter((n) => Number.isFinite(n) && n >= 1 && n <= 25);
  return nums.length > 0 ? Math.min(...nums) : null;
}

function estimateYearsExperienceFromResume(text: string): number | null {
  // First check explicit claim like "6+ years of experience"
  const explicit = extractMinYearsFromText(text);

  // Also calculate span from date ranges (e.g., 2019 – Present, May 2022 - 2024)
  const currentYear = new Date().getFullYear();
  const rangeRegex = /\b(19\d{2}|20\d{2})\s*[–—-]\s*(present|current|now|19\d{2}|20\d{2})\b/gi;
  const intervals: Array<[number, number]> = [];
  let match: RegExpExecArray | null;
  while ((match = rangeRegex.exec(text)) !== null) {
    const start = Number.parseInt(match[1], 10);
    const endRaw = match[2].toLowerCase();
    const end =
      endRaw === 'present' || endRaw === 'current' || endRaw === 'now'
        ? currentYear
        : Number.parseInt(endRaw, 10);
    if (start >= 1980 && end >= start && end <= currentYear + 1 && end - start <= 45) {
      // Ignore education lines where a range is likely a degree span
      const contextStart = Math.max(0, match.index - 60);
      const context = text.slice(contextStart, match.index + match[0].length + 20);
      if (/\b(?:b\.?s\.?|m\.?s\.?|bachelor|master|university|college|gpa|graduated)\b/i.test(context)) {
        continue;
      }
      intervals.push([start, end]);
    }
  }

  let spanYears: number | null = null;
  if (intervals.length > 0) {
    intervals.sort((a, b) => a[0] - b[0]);
    const merged: Array<[number, number]> = [intervals[0]];
    for (let i = 1; i < intervals.length; i++) {
      const last = merged[merged.length - 1];
      if (intervals[i][0] <= last[1]) {
        last[1] = Math.max(last[1], intervals[i][1]);
      } else {
        merged.push(intervals[i]);
      }
    }
    const total = merged.reduce((sum, [s, e]) => sum + Math.max(0.5, e - s), 0);
    spanYears = Math.round(total * 10) / 10;
  }

  if (explicit !== null && spanYears !== null) return Math.max(explicit, spanYears);
  return explicit ?? spanYears;
}

function highestDegreeLevel(text: string): { level: number; label: string | null } {
  for (const deg of DEGREE_PATTERNS) {
    if (deg.regex.test(text)) {
      return { level: deg.level, label: deg.label };
    }
  }
  return { level: 0, label: null };
}

export function analyzeJobDescription(jdText: string): JobRequirements {
  const trimmed = jdText.trim();
  if (!trimmed) {
    return {
      rawText: '',
      requiredSkills: [],
      preferredSkills: [],
      softSkills: [],
      tools: [],
      minYearsExperience: null,
      experienceRequirements: [],
      educationRequirements: [],
    };
  }

  const lines = trimmed
    .split('\n')
    .map((l) => l.trim().replace(/^[-•*▪◦▸►‣]\s+/, ''))
    .filter(Boolean);

  const requiredSkills: string[] = [];
  const preferredSkills: string[] = [];
  const softSkills: string[] = [];
  const tools: string[] = [];
  const experienceRequirements: string[] = [];
  const educationRequirements: string[] = [];

  let currentSection: 'general' | 'required' | 'preferred' = 'general';

  for (const line of lines) {
    const isShortHeading = line.length < 48 && !/[.!?]$/.test(line);
    if (isShortHeading) {
      if (/\b(?:preferred|nice to have|bonus|plus)\b/i.test(line)) {
        currentSection = 'preferred';
      } else if (/\b(?:requirements|required|qualifications|must have|what we look for)\b/i.test(line)) {
        currentSection = 'required';
      }
    }

    const lineIsPreferred = currentSection === 'preferred' || PREFERRED_LINE_REGEX.test(line);
    const lowerLine = line.toLowerCase();

    for (const entry of SKILL_CATALOG) {
      if (countEntryMatches(lowerLine, entry) > 0) {
        if (entry.group === 'soft') {
          softSkills.push(entry.label);
        } else if (entry.group === 'tool') {
          tools.push(entry.label);
          if (lineIsPreferred) {
            preferredSkills.push(entry.label);
          } else {
            requiredSkills.push(entry.label);
          }
        } else {
          if (lineIsPreferred) {
            preferredSkills.push(entry.label);
          } else {
            requiredSkills.push(entry.label);
          }
        }
      }
    }

    if (EXPERIENCE_LINE_REGEX.test(line) && line.length >= 16 && line.length <= 220) {
      experienceRequirements.push(line);
    }

    if (EDUCATION_LINE_REGEX.test(line) && line.length >= 12 && line.length <= 220) {
      educationRequirements.push(line);
    }
  }

  const dedupedRequired = dedupeStrings(requiredSkills);
  const requiredKeySet = new Set(dedupedRequired.map((s) => s.toLowerCase()));
  const dedupedPreferred = dedupeStrings(preferredSkills).filter(
    (s) => !requiredKeySet.has(s.toLowerCase())
  );

  return {
    rawText: trimmed,
    requiredSkills: dedupedRequired,
    preferredSkills: dedupedPreferred,
    softSkills: dedupeStrings(softSkills),
    tools: dedupeStrings(tools),
    minYearsExperience: extractMinYearsFromText(trimmed),
    experienceRequirements: dedupeStrings(experienceRequirements).slice(0, 6),
    educationRequirements: dedupeStrings(educationRequirements).slice(0, 4),
  };
}

function getGradeLabel(score: number): AnalysisResult['gradeLabel'] {
  if (score >= 82) return 'Strong Match';
  if (score >= 68) return 'Good Foundation';
  if (score >= 50) return 'Needs Refinement';
  return 'Low Readiness';
}

export function scoreResume(
  resumeText: string,
  jobInput: string | JobRequirements = '',
  options?: { fileName?: string; pageCount?: number }
): AnalysisResult {
  const trimmedResume = resumeText.trim();
  const resumeLower = trimmedResume.toLowerCase();

  const requirements: JobRequirements =
    typeof jobInput === 'string'
      ? analyzeJobDescription(jobInput)
      : jobInput;

  const hasJobDescription =
    requirements.rawText.trim().length >= 20 ||
    requirements.requiredSkills.length > 0 ||
    requirements.preferredSkills.length > 0 ||
    requirements.softSkills.length > 0 ||
    requirements.tools.length > 0;

  const jdLower = requirements.rawText.toLowerCase();

  const lines = trimmedResume.split('\n').map((l) => l.trim());
  const nonEmptyLines = lines.filter(Boolean);
  const wordCount = (trimmedResume.match(/[A-Za-z0-9+#.-]+/g) ?? []).length;
  const bullets = extractBullets(nonEmptyLines);

  // Contact details
  const hasEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(trimmedResume);
  const hasPhone = /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)|\d{2,4})[\s.-]?\d{3,4}[\s.-]?\d{4}/.test(
    trimmedResume
  );
  const hasLink = /(?:linkedin\.com|github\.com|gitlab\.com|portfolio|https?:\/\/|www\.)/i.test(
    trimmedResume
  );

  // Sections
  const sections: SectionDetection[] = SECTION_PATTERNS.map((def) => {
    const matchedLine = nonEmptyLines.find((line) => def.regex.test(line));
    return {
      id: def.id,
      label: def.label,
      found: Boolean(matchedLine),
      headingMatch: matchedLine,
    };
  });

  // Experience & impact metrics
  const metricPattern =
    /(?:\$\s?\d[\d,.]*[kKmMbB]?|\d+(?:\.\d+)?\s?%|\d+(?:\.\d+)?[xX]\b|\b\d{1,3}(?:,\d{3})+\b|\b\d+\s?(?:\+|k|K|m|M|users|customers|engineers|products|tools|hours|days|weeks|months|seconds|ms|orders|requests|stars|clients|projects|teams|percent)\b)/i;
  const quantifiedBullets = bullets.filter((b) => metricPattern.test(b));
  const strongVerbBullets = bullets.filter((b) => {
    const firstWord = (b.split(/\s+/)[0] ?? '').replace(/[^a-zA-Z]/g, '').toLowerCase();
    return STRONG_ACTION_VERBS.includes(firstWord);
  });

  const weakPhraseHits = WEAK_PHRASES.filter((phrase) => resumeLower.includes(phrase));
  const clicheHits = CLICHE_WORDS.filter((word) => resumeLower.includes(word));
  const firstPersonCount = (
    trimmedResume.match(/(?<![a-zA-Z])(?:I|me|my|mine)(?![a-zA-Z])/g) ?? []
  ).length;

  const avgBulletWords =
    bullets.length > 0
      ? Math.round(
          bullets.reduce((sum, b) => sum + b.split(/\s+/).filter(Boolean).length, 0) /
            bullets.length
        )
      : 0;

  const detectedYearsExperience = estimateYearsExperienceFromResume(trimmedResume);

  // Date & formatting checks
  const hasMonthYearDates = /\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{4}\b/i.test(
    trimmedResume
  );
  const hasYearRanges = /\b(?:19\d{2}|20\d{2})\s*[–—-]\s*(?:19\d{2}|20\d{2}|present|current)\b/i.test(
    trimmedResume
  );
  const hasNumericDates = /\b(?:0?[1-9]|1[0-2])\/\d{4}\b/.test(trimmedResume);
  const hasMixedDateFormats = hasMonthYearDates && hasNumericDates;

  const weirdChars =
    trimmedResume.match(
      /[^\x09\x0A\x0D\x20-\x7E\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026\u25AA\u25E6\u25B8\u00B7]/g
    ) ?? [];
  const longLines = nonEmptyLines.filter(
    (line) => !/^[-•*▪◦▸►‣–—]/.test(line) && line.split(/\s+/).length > 55
  );

  // Build unified keyword list grouped into technical, soft, and tool
  const keywordMap = new Map<string, KeywordMatch>();
  const addKeyword = (
    label: string,
    group: KeywordGroup,
    importance: RequirementImportance
  ) => {
    const key = label.trim().toLowerCase();
    if (!key) return;
    const existing = keywordMap.get(key);
    const countInResume = countSkillLabelInText(resumeLower, label);
    const countInJd = jdLower ? countSkillLabelInText(jdLower, label) : 0;
    if (existing) {
      if (importance === 'required') existing.importance = 'required';
      return;
    }
    keywordMap.set(key, {
      term: label.trim(),
      group,
      importance,
      matched: countInResume > 0,
      countInResume,
      countInJd,
    });
  };

  if (hasJobDescription) {
    for (const s of requirements.requiredSkills) {
      addKeyword(s, inferKeywordGroup(s), 'required');
    }
    for (const s of requirements.preferredSkills) {
      addKeyword(s, inferKeywordGroup(s), 'preferred');
    }
    for (const t of requirements.tools) {
      const imp: RequirementImportance = requirements.preferredSkills.some(
        (p) => p.toLowerCase() === t.toLowerCase()
      )
        ? 'preferred'
        : 'required';
      addKeyword(t, 'tool', imp);
    }
    for (const s of requirements.softSkills) {
      addKeyword(s, 'soft', 'general');
    }
  } else {
    for (const entry of SKILL_CATALOG) {
      const count = countEntryMatches(resumeLower, entry);
      if (count > 0) {
        keywordMap.set(entry.label.toLowerCase(), {
          term: entry.label,
          group: entry.group,
          importance: 'general',
          matched: true,
          countInResume: count,
          countInJd: 0,
        });
      }
    }
  }

  const keywords = Array.from(keywordMap.values()).sort((a, b) => {
    const impRank: Record<RequirementImportance, number> = {
      required: 3,
      preferred: 2,
      general: 1,
    };
    if (a.matched !== b.matched) return a.matched ? 1 : -1;
    if (impRank[b.importance] !== impRank[a.importance]) {
      return impRank[b.importance] - impRank[a.importance];
    }
    if (b.countInJd !== a.countInJd) return b.countInJd - a.countInJd;
    return a.term.localeCompare(b.term);
  });

  const matchedKeywordsCount = keywords.filter((k) => k.matched).length;
  const totalKeywordsCount = keywords.length;

  // ============================================================
  // Transparent 100-Point Scoring Rubric:
  //   Skills:      25 pts
  //   Keywords:    25 pts
  //   Experience:  20 pts
  //   Education:   10 pts
  //   Formatting:  20 pts
  // ============================================================
  const checks: AuditCheck[] = [];

  // 1. SKILLS (25 pts)
  const hasSkillsSection = sections.find((s) => s.id === 'skills')?.found ?? false;
  if (hasJobDescription && (requirements.requiredSkills.length > 0 || requirements.preferredSkills.length > 0)) {
    const reqList = requirements.requiredSkills;
    const prefList = requirements.preferredSkills;
    const matchedReq = reqList.filter((s) => countSkillLabelInText(resumeLower, s) > 0);
    const matchedPref = prefList.filter((s) => countSkillLabelInText(resumeLower, s) > 0);
    const missingReq = reqList.filter((s) => !matchedReq.includes(s));
    const missingPref = prefList.filter((s) => !matchedPref.includes(s));

    const reqPoints = reqList.length > 0 ? Math.round((matchedReq.length / reqList.length) * 18) : 18;
    const prefPoints = prefList.length > 0 ? Math.round((matchedPref.length / prefList.length) * 4) : 4;
    const skillHeadingPoints = hasSkillsSection ? 3 : 0;

    checks.push({
      id: 'required-skills',
      category: 'skills',
      title: 'Required Skills Coverage',
      status:
        reqList.length === 0 || matchedReq.length / reqList.length >= 0.75
          ? 'pass'
          : matchedReq.length / reqList.length >= 0.45
            ? 'warning'
            : 'issue',
      score: reqPoints,
      maxScore: 18,
      summary:
        reqList.length > 0
          ? `Matched ${matchedReq.length} of ${reqList.length} required skills extracted from the job description.`
          : 'No specific required skills were listed; awarded full baseline points.',
      suggestion:
        missingReq.length > 0
          ? 'Highlight any missing required skills that genuinely reflect your past work.'
          : 'All extracted required skills are present in your resume.',
      evidence: missingReq.slice(0, 6).map((s) => `Missing required: ${s}`),
    });

    checks.push({
      id: 'preferred-skills',
      category: 'skills',
      title: 'Preferred / Bonus Skills',
      status:
        prefList.length === 0 || matchedPref.length / prefList.length >= 0.5
          ? 'pass'
          : 'warning',
      score: prefPoints,
      maxScore: 4,
      summary:
        prefList.length > 0
          ? `Matched ${matchedPref.length} of ${prefList.length} preferred skills.`
          : 'No separate preferred skills extracted; baseline credit applied.',
      suggestion:
        missingPref.length > 0
          ? 'Include preferred tools or competencies only if you have real experience using them.'
          : 'Strong coverage of preferred qualifications.',
      evidence: missingPref.slice(0, 5).map((s) => `Optional gap: ${s}`),
    });

    checks.push({
      id: 'skills-section-heading',
      category: 'skills',
      title: 'Dedicated Skills Section',
      status: hasSkillsSection ? 'pass' : 'issue',
      score: skillHeadingPoints,
      maxScore: 3,
      summary: hasSkillsSection
        ? 'Found a dedicated Skills heading for clean parser indexing.'
        : 'No standard Skills heading was detected.',
      suggestion: 'Group your stack under a clear "Skills" or "Technical Skills" heading.',
    });
  } else {
    const techAndToolCount = keywords.filter((k) => k.group !== 'soft').length;
    const pts = Math.min(22, Math.round((techAndToolCount / 14) * 22));
    checks.push({
      id: 'baseline-skills',
      category: 'skills',
      title: 'Recognized Technical & Tool Skills',
      status: techAndToolCount >= 12 ? 'pass' : techAndToolCount >= 6 ? 'warning' : 'issue',
      score: pts,
      maxScore: 22,
      summary: `Detected ${techAndToolCount} recognized technical skills and tools (general mode — add a job description for requirement matching).`,
      suggestion: 'Paste a target job description to score against exact required and preferred skills.',
      evidence: keywords.slice(0, 6).map((k) => `${k.term} (${k.countInResume}x)`),
    });
    checks.push({
      id: 'skills-section-heading',
      category: 'skills',
      title: 'Dedicated Skills Section',
      status: hasSkillsSection ? 'pass' : 'issue',
      score: hasSkillsSection ? 3 : 0,
      maxScore: 3,
      summary: hasSkillsSection
        ? 'Found a clear Skills section heading.'
        : 'No dedicated Skills heading was detected.',
      suggestion: 'Add a labeled "Skills" or "Technical Skills" section grouped by type.',
    });
  }

  // 2. KEYWORDS (25 pts)
  const groupScore = (group: KeywordGroup, maxPts: number, title: string) => {
    const list = keywords.filter((k) => k.group === group);
    const matched = list.filter((k) => k.matched);
    const missing = list.filter((k) => !k.matched);
    if (!hasJobDescription) {
      const target = group === 'technical' ? 6 : group === 'tool' ? 4 : 2;
      const pts = Math.min(maxPts, Math.round((matched.length / target) * maxPts));
      checks.push({
        id: `kw-${group}`,
        category: 'keywords',
        title,
        status: matched.length >= target ? 'pass' : matched.length >= Math.ceil(target / 2) ? 'warning' : 'issue',
        score: pts,
        maxScore: maxPts,
        summary: `Found ${matched.length} ${group} keyword(s) in your resume.`,
        suggestion: `Include concrete ${group === 'soft' ? 'leadership/collaboration' : group} terms evidenced in your roles.`,
        evidence: matched.slice(0, 5).map((k) => `${k.term} (${k.countInResume}x)`),
      });
      return;
    }

    const pts = list.length > 0 ? Math.round((matched.length / list.length) * maxPts) : maxPts;
    const ratio = list.length > 0 ? matched.length / list.length : 1;
    checks.push({
      id: `kw-${group}`,
      category: 'keywords',
      title,
      status: ratio >= 0.7 ? 'pass' : ratio >= 0.4 ? 'warning' : 'issue',
      score: pts,
      maxScore: maxPts,
      summary:
        list.length > 0
          ? `Matched ${matched.length} of ${list.length} ${group} keywords from the job description (${Math.round(ratio * 100)}%).`
          : `No specific ${group} keywords extracted from the job description (full credit applied).`,
      suggestion:
        missing.length > 0
          ? `Consider reflecting relevant missing terms naturally in experience bullets where supported by your work.`
          : `Strong ${group} keyword alignment.`,
      evidence: missing.slice(0, 5).map((k) => `Missing: ${k.term}`),
    });
  };

  groupScore('technical', 11, 'Technical Skill Keywords');
  groupScore('tool', 9, 'Tools & Platform Keywords');
  groupScore('soft', 5, 'Soft Skill Keywords');

  // 3. EXPERIENCE (20 pts)
  const hasExperienceSection = sections.find((s) => s.id === 'experience')?.found ?? false;
  checks.push({
    id: 'experience-section',
    category: 'experience',
    title: 'Work Experience & Timeline',
    status: hasExperienceSection && (hasYearRanges || hasMonthYearDates) ? 'pass' : hasExperienceSection ? 'warning' : 'issue',
    score: (hasExperienceSection ? 4 : 0) + (hasYearRanges || hasMonthYearDates ? 2 : 0),
    maxScore: 6,
    summary: hasExperienceSection
      ? detectedYearsExperience !== null
        ? `Experience section found with approximately ${detectedYearsExperience} year(s) of experience detected.`
        : 'Experience section found, though date ranges could not be parsed cleanly.'
      : 'No standard Work Experience heading detected.',
    suggestion:
      hasExperienceSection && (hasYearRanges || hasMonthYearDates)
        ? 'Clear chronological work history detected.'
        : 'Add a standard "Experience" section with company names, roles, and date ranges (e.g., May 2022 – Present).',
  });

  if (requirements.minYearsExperience !== null) {
    const meetsYears =
      detectedYearsExperience !== null &&
      detectedYearsExperience >= requirements.minYearsExperience;
    const closeYears =
      detectedYearsExperience !== null &&
      detectedYearsExperience >= requirements.minYearsExperience - 1;
    checks.push({
      id: 'years-match',
      category: 'experience',
      title: 'Years of Experience Alignment',
      status: meetsYears ? 'pass' : closeYears ? 'warning' : 'issue',
      score: meetsYears ? 4 : closeYears ? 2 : 0,
      maxScore: 4,
      summary:
        detectedYearsExperience !== null
          ? `Job asks for ${requirements.minYearsExperience}+ years; detected ~${detectedYearsExperience} year(s) on your resume.`
          : `Job asks for ${requirements.minYearsExperience}+ years; could not determine total years from resume dates.`,
      suggestion: meetsYears
        ? 'Your experience timeline meets the stated minimum.'
        : 'Make sure all relevant roles, internships, and date ranges are clearly shown in your summary and work history.',
    });
  } else {
    checks.push({
      id: 'years-match',
      category: 'experience',
      title: 'Experience Depth',
      status: bullets.length >= 4 ? 'pass' : bullets.length >= 2 ? 'warning' : 'issue',
      score: bullets.length >= 4 ? 4 : bullets.length >= 2 ? 2 : 0,
      maxScore: 4,
      summary: `${bullets.length} structured achievement bullet(s) found.`,
      suggestion: 'Use 3–5 concise bullet points per recent role to clearly demonstrate scope and impact.',
    });
  }

  const quantRatio = bullets.length > 0 ? quantifiedBullets.length / bullets.length : 0;
  checks.push({
    id: 'quantified-impact',
    category: 'experience',
    title: 'Quantified Outcomes & Metrics',
    status: quantRatio >= 0.45 && quantifiedBullets.length >= 3 ? 'pass' : quantifiedBullets.length >= 1 ? 'warning' : 'issue',
    score: bullets.length === 0 ? 0 : Math.min(6, Math.round((quantRatio / 0.55) * 6)),
    maxScore: 6,
    summary:
      bullets.length > 0
        ? `${quantifiedBullets.length} of ${bullets.length} bullets (${Math.round(quantRatio * 100)}%) include measurable figures.`
        : 'No bullet points found to measure quantified results.',
    suggestion: 'Back up achievements with real metrics (%, latency, users, revenue, hours saved, or team size).',
    evidence: quantifiedBullets.slice(0, 3),
  });

  const verbRatio = bullets.length > 0 ? strongVerbBullets.length / bullets.length : 0;
  checks.push({
    id: 'action-verbs',
    category: 'experience',
    title: 'Direct Action Verb Openings',
    status: verbRatio >= 0.6 && weakPhraseHits.length === 0 ? 'pass' : verbRatio >= 0.35 ? 'warning' : 'issue',
    score:
      bullets.length === 0
        ? 0
        : Math.max(
            0,
            Math.min(4, Math.round(verbRatio * 4) - Math.min(2, weakPhraseHits.length))
          ),
    maxScore: 4,
    summary: `${strongVerbBullets.length} of ${bullets.length} bullets start with strong action verbs.${
      weakPhraseHits.length > 0 ? ` Detected ${weakPhraseHits.length} passive phrase(s).` : ''
    }`,
    suggestion:
      weakPhraseHits.length > 0
        ? `Replace passive wording (${weakPhraseHits.slice(0, 3).join(', ')}) with direct verbs like "Built", "Reduced", or "Led".`
        : 'Direct, active phrasing across experience bullets.',
    evidence: weakPhraseHits.map((p) => `Passive phrase: "${p}"`),
  });

  // 4. EDUCATION (10 pts)
  const hasEducationSection = sections.find((s) => s.id === 'education')?.found ?? false;
  const resumeDeg = highestDegreeLevel(trimmedResume);
  const jdDeg = highestDegreeLevel(requirements.educationRequirements.join(' '));
  const eduSectionScore = hasEducationSection ? 5 : resumeDeg.level > 0 ? 3 : 0;

  let eduMatchScore = 5;
  let eduMatchSummary = 'No specific degree requirement extracted from the job description; baseline credit applied.';
  let eduMatchStatus: AuditCheck['status'] = 'pass';
  let eduMatchSuggestion = 'List your highest degree, institution, and graduation year cleanly.';

  if (jdDeg.level > 0) {
    if (resumeDeg.level >= jdDeg.level) {
      eduMatchScore = 5;
      eduMatchSummary = `Resume shows ${resumeDeg.label}, meeting or exceeding the requested ${jdDeg.label}.`;
      eduMatchStatus = 'pass';
    } else if (resumeDeg.level > 0) {
      eduMatchScore = 3;
      eduMatchSummary = `Job mentions ${jdDeg.label}; resume lists ${resumeDeg.label}.`;
      eduMatchStatus = 'warning';
      eduMatchSuggestion = 'Emphasize relevant coursework, certifications, or equivalent hands-on experience.';
    } else {
      eduMatchScore = 1;
      eduMatchSummary = `Job mentions ${jdDeg.label}, but no matching degree was detected on your resume.`;
      eduMatchStatus = 'issue';
      eduMatchSuggestion = 'Add your education details or highlight equivalent practical experience and certifications.';
    }
  } else if (!hasEducationSection && resumeDeg.level === 0) {
    eduMatchScore = 2;
    eduMatchStatus = 'warning';
    eduMatchSummary = 'No education history or degree credentials detected.';
    eduMatchSuggestion = 'Include an Education section (or relevant certifications if self-taught).';
  }

  checks.push({
    id: 'education-section',
    category: 'education',
    title: 'Education Section Presence',
    status: hasEducationSection ? 'pass' : resumeDeg.level > 0 ? 'warning' : 'issue',
    score: eduSectionScore,
    maxScore: 5,
    summary: hasEducationSection
      ? `Education section detected${resumeDeg.label ? ` (${resumeDeg.label})` : ''}.`
      : 'No standard "Education" section heading found.',
    suggestion: hasEducationSection
      ? 'Education details are clearly grouped.'
      : 'Add a standard "Education" heading so ATS parsers can capture your credentials.',
  });

  checks.push({
    id: 'education-match',
    category: 'education',
    title: 'Degree & Credential Alignment',
    status: eduMatchStatus,
    score: eduMatchScore,
    maxScore: 5,
    summary: eduMatchSummary,
    suggestion: eduMatchSuggestion,
  });

  // 5. FORMATTING (20 pts)
  const contactCount = (hasEmail ? 1 : 0) + (hasPhone ? 1 : 0) + (hasLink ? 1 : 0);
  checks.push({
    id: 'contact-header',
    category: 'formatting',
    title: 'Contact Information Header',
    status: contactCount === 3 ? 'pass' : contactCount >= 2 ? 'warning' : 'issue',
    score: contactCount * 2,
    maxScore: 6,
    summary: `Found ${hasEmail ? 'email' : 'no email'}, ${hasPhone ? 'phone' : 'no phone'}, and ${hasLink ? 'profile/portfolio link' : 'no profile link'}.`,
    suggestion:
      contactCount === 3
        ? 'Complete contact information detected.'
        : 'Include email, phone number, and a LinkedIn or GitHub/portfolio URL near the top.',
    evidence: [
      !hasEmail ? 'Missing email address' : '',
      !hasPhone ? 'Missing phone number' : '',
      !hasLink ? 'Missing LinkedIn/GitHub/portfolio URL' : '',
    ].filter(Boolean),
  });

  const lengthOk = wordCount >= 300 && wordCount <= 950;
  const lengthWarn = (wordCount >= 180 && wordCount < 300) || (wordCount > 950 && wordCount <= 1250);
  checks.push({
    id: 'word-count-balance',
    category: 'formatting',
    title: 'Word Count & Page Balance',
    status: lengthOk ? 'pass' : lengthWarn ? 'warning' : 'issue',
    score: lengthOk ? 4 : lengthWarn ? 2 : 0,
    maxScore: 4,
    summary: `${wordCount.toLocaleString()} words (est. ${options?.pageCount ?? Math.max(1, Math.round((wordCount / 500) * 10) / 10)} page(s)). Recommended range: 300–950 words.`,
    suggestion:
      wordCount < 300
        ? 'Expand key roles with measurable outcomes and specific skills.'
        : wordCount > 950
          ? 'Trim older or repetitive bullets so recruiters can scan highlights quickly.'
          : 'Well-balanced length for automated screening and recruiter review.',
  });

  const bulletLenOk = avgBulletWords >= 10 && avgBulletWords <= 28;
  checks.push({
    id: 'scannability',
    category: 'formatting',
    title: 'Bullet Conciseness & Tone',
    status:
      bullets.length >= 4 && bulletLenOk && clicheHits.length === 0 && firstPersonCount === 0
        ? 'pass'
        : bullets.length >= 2
          ? 'warning'
          : 'issue',
    score:
      (bullets.length >= 4 ? 1 : 0) +
      (bulletLenOk ? 2 : 0) +
      (clicheHits.length === 0 && firstPersonCount === 0 ? 1 : 0),
    maxScore: 4,
    summary: `${bullets.length} bullets (avg. ${avgBulletWords} words).${
      clicheHits.length > 0 ? ` ${clicheHits.length} cliché(s).` : ''
    }${firstPersonCount > 0 ? ` ${firstPersonCount} first-person pronoun(s).` : ''}`,
    suggestion: 'Keep bullets to 1–2 concise lines (12–26 words), avoid "I/my", and skip vague buzzwords.',
    evidence: [
      ...clicheHits.slice(0, 3).map((w) => `Buzzword: "${w}"`),
      firstPersonCount > 0 ? `First-person pronoun count: ${firstPersonCount}` : '',
      longLines.length > 0 ? `${longLines.length} dense paragraph(s) > 55 words` : '',
    ].filter(Boolean),
  });

  checks.push({
    id: 'date-consistency',
    category: 'formatting',
    title: 'Date Format Consistency',
    status: !hasMixedDateFormats && (hasMonthYearDates || hasYearRanges || hasNumericDates)
      ? 'pass'
      : hasMixedDateFormats
        ? 'warning'
        : 'issue',
    score: hasMixedDateFormats ? 2 : hasMonthYearDates || hasYearRanges || hasNumericDates ? 3 : 0,
    maxScore: 3,
    summary: hasMixedDateFormats
      ? 'Mixed date formats detected (e.g., "May 2022" and "05/2022").'
      : hasMonthYearDates || hasYearRanges || hasNumericDates
        ? 'Consistent date format detected.'
        : 'No consistent employment/education date ranges found.',
    suggestion: 'Use one uniform format like "May 2022 – Present" across every entry.',
  });

  checks.push({
    id: 'plain-text-safety',
    category: 'formatting',
    title: 'Plain-Text Parsing Hygiene',
    status: weirdChars.length === 0 && longLines.length <= 1 ? 'pass' : 'warning',
    score: (weirdChars.length === 0 ? 2 : 0) + (longLines.length <= 1 ? 1 : 0),
    maxScore: 3,
    summary:
      weirdChars.length === 0
        ? 'No unsupported symbols or garbled characters found in extracted text.'
        : `Detected ${weirdChars.length} unusual symbol(s) that may confuse legacy ATS parsers.`,
    suggestion: 'Use standard single-column headings, plain bullets, and avoid icons or embedded text boxes.',
    evidence:
      weirdChars.length > 0
        ? [`Symbols: ${Array.from(new Set(weirdChars)).slice(0, 6).join(' ')}`]
        : undefined,
  });

  const categoryDefs: Array<{
    id: CategoryId;
    label: string;
    maxScore: number;
    description: string;
    formulaExplanation: string;
  }> = [
    {
      id: 'skills',
      label: 'Skills',
      maxScore: 25,
      description: 'Required and preferred skills overlap plus dedicated Skills section.',
      formulaExplanation: hasJobDescription
        ? '18 pts required skills ratio + 4 pts preferred skills ratio + 3 pts dedicated Skills heading.'
        : '22 pts recognized technical/tool skill count (scaled to 14 skills) + 3 pts dedicated Skills heading.',
    },
    {
      id: 'keywords',
      label: 'Keywords',
      maxScore: 25,
      description: 'Matched keywords across technical skills, tools, and soft skills.',
      formulaExplanation: hasJobDescription
        ? '11 pts technical skill match ratio + 9 pts tools/platform match ratio + 5 pts soft skill match ratio.'
        : '11 pts technical density + 9 pts tools density + 5 pts soft skill density.',
    },
    {
      id: 'experience',
      label: 'Experience',
      maxScore: 20,
      description: 'Work history structure, timeline match, quantified impact, and verbs.',
      formulaExplanation:
        '6 pts Experience section & dates + 4 pts years alignment (or bullet depth) + 6 pts quantified bullets + 4 pts strong action verbs.',
    },
    {
      id: 'education',
      label: 'Education',
      maxScore: 10,
      description: 'Education section presence and degree requirement alignment.',
      formulaExplanation:
        '5 pts Education section heading + 5 pts degree alignment against job description (baseline credit when unspecified).',
    },
    {
      id: 'formatting',
      label: 'Formatting',
      maxScore: 20,
      description: 'Contact details, length balance, bullet conciseness, and parser safety.',
      formulaExplanation:
        '6 pts contact info + 4 pts word count balance + 4 pts bullet conciseness/tone + 3 pts date consistency + 3 pts plain-text hygiene.',
    },
  ];

  const categories: CategoryScore[] = categoryDefs.map((def) => {
    const catChecks = checks.filter((c) => c.category === def.id);
    const earned = catChecks.reduce((s, c) => s + c.score, 0);
    const max = catChecks.reduce((s, c) => s + c.maxScore, 0);
    return {
      id: def.id,
      label: def.label,
      score: earned,
      maxScore: max,
      percentage: max > 0 ? Math.round((earned / max) * 100) : 0,
      description: def.description,
      formulaExplanation: def.formulaExplanation,
      passedCount: catChecks.filter((c) => c.status === 'pass').length,
      warningCount: catChecks.filter((c) => c.status === 'warning').length,
      issueCount: catChecks.filter((c) => c.status === 'issue').length,
    };
  });

  const overallScore = categories.reduce((s, c) => s + c.score, 0);

  const strengths = checks
    .filter((c) => c.status === 'pass')
    .sort((a, b) => b.maxScore - a.maxScore)
    .slice(0, 4)
    .map((c) => `${c.title}: ${c.summary}`);

  const weaknesses = checks
    .filter((c) => c.status !== 'pass')
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === 'issue' ? -1 : 1;
      return b.maxScore - b.score - (a.maxScore - a.score);
    })
    .slice(0, 5)
    .map((c) => `${c.title}: ${c.summary}`);

  const recommendations = dedupeStrings(
    checks
      .filter((c) => c.status !== 'pass')
      .sort((a, b) => {
        if (a.status !== b.status) return a.status === 'issue' ? -1 : 1;
        return b.maxScore - b.score - (a.maxScore - a.score);
      })
      .map((c) => c.suggestion)
  ).slice(0, 6);

  const metrics: ResumeMetrics = {
    wordCount,
    lineCount: nonEmptyLines.length,
    bulletCount: bullets.length,
    quantifiedBulletCount: quantifiedBullets.length,
    strongVerbCount: strongVerbBullets.length,
    weakPhraseCount: weakPhraseHits.length,
    avgBulletWords,
    estimatedPages: options?.pageCount ?? Math.max(1, Math.round((wordCount / 500) * 10) / 10),
    detectedYearsExperience,
    hasEmail,
    hasPhone,
    hasLink,
  };

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    analyzedAt: new Date().toISOString(),
    resumeTitle: detectTitle(trimmedResume, options?.fileName),
    fileName: options?.fileName,
    pageCount: options?.pageCount,
    hasJobDescription,
    overallScore,
    gradeLabel: getGradeLabel(overallScore),
    categories,
    checks,
    keywords,
    matchedKeywordsCount,
    totalKeywordsCount,
    sections,
    metrics,
    requirements,
    strengths,
    weaknesses,
    recommendations,
    rawResumeText: trimmedResume,
    rawJobDescription: requirements.rawText,
  };
}

export function compareResumes(
  resumeAText: string,
  resumeBText: string,
  jobInput: string | JobRequirements = '',
  labels?: { a?: string; b?: string }
): ComparisonResult {
  const resultA = scoreResume(resumeAText, jobInput);
  const resultB = scoreResume(resumeBText, jobInput);

  const matchedA = new Set(resultA.keywords.filter((k) => k.matched).map((k) => k.term));
  const matchedB = new Set(resultB.keywords.filter((k) => k.matched).map((k) => k.term));

  const newlyMatchedKeywords = Array.from(matchedB).filter((t) => !matchedA.has(t));
  const lostKeywords = Array.from(matchedA).filter((t) => !matchedB.has(t));
  const stillMissingKeywords = resultB.keywords
    .filter((k) => !k.matched)
    .map((k) => k.term);

  const categoryDeltas = resultA.categories.map((catA) => {
    const catB = resultB.categories.find((c) => c.id === catA.id)!;
    return {
      id: catA.id,
      label: catA.label,
      scoreA: catA.score,
      scoreB: catB.score,
      maxScore: catA.maxScore,
      delta: catB.score - catA.score,
    };
  });

  return {
    labelA: labels?.a || 'Version A',
    labelB: labels?.b || 'Version B',
    resultA,
    resultB,
    scoreDelta: resultB.overallScore - resultA.overallScore,
    categoryDeltas,
    newlyMatchedKeywords,
    lostKeywords,
    stillMissingKeywords,
    keywordDelta: resultB.matchedKeywordsCount - resultA.matchedKeywordsCount,
  };
}
