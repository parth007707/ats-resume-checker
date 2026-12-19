# Agent Skill Package — ATS Resume Checker

This folder isolates the reusable TypeScript interface for packaging the ATS Resume Checker scoring engine into an agent skill or CLI tool.

## Entry Point

Import directly from `./index.ts`:

```ts
import {
  analyzeJobDescription,
  scoreResume,
  compareResumes,
} from './index';

const requirements = analyzeJobDescription(jobDescriptionText);
const report = scoreResume(resumeText, requirements);
```

## Notes

- Zero browser/DOM dependencies (`src/core/atsEngine.ts` runs identically in Node.js and browser bundles).
- All scoring rules sum transparently to 100 points.
- Personal resume content is processed purely in memory and never persisted or logged.
