---
name: ats-resume-checker
description: Deterministic ATS resume scoring, job description requirement extraction, keyword gap analysis, and two-version resume comparison without storing personal data.
---

# ATS Resume Checker Skill

This directory exposes the standalone scoring engine from `src/core/atsEngine.ts` so it can be packaged for agent workflows (e.g., Agensi) without any browser, DOM, or database dependencies.

## Available Operations

1. `analyzeJobDescription(jdText: string): JobRequirements`
   Extracts required skills, preferred skills, soft skills, tools, minimum years of experience, experience requirements, and education requirements from a raw job posting.

2. `scoreResume(resumeText: string, jobInput: string | JobRequirements, options?: { fileName?: string; pageCount?: number }): AnalysisResult`
   Produces a deterministic 0–100 score across five weighted categories:
   - Skills (25 points)
   - Keywords (25 points)
   - Experience (20 points)
   - Education (10 points)
   - Formatting (20 points)

   Includes itemized audit checks, formula explanations, grouped keyword gaps (`technical`, `soft`, `tool`), strengths, weaknesses, and prioritized recommendations.

3. `compareResumes(resumeAText: string, resumeBText: string, jobInput: string | JobRequirements, labels?: { a?: string; b?: string }): ComparisonResult`
   Compares two versions of a resume against the same job description or edited requirements, returning overall/category score deltas and newly matched, lost, and still-missing keywords.

## Privacy & Integrity

- Pure in-memory computation: no file persistence, network calls, or logging of personal resume text.
- Deterministic outputs: no random scores or fabricated qualifications.
