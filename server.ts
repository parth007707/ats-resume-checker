import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number.parseInt(process.env.PORT ?? '3000', 10) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const MODEL_NAME = 'gemini-helium';

const MAX_RESUME_CHARS = 60000;
const MAX_JD_CHARS = 30000;

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function mapGeminiError(error: unknown): { status: number; message: string } {
  const rawMessage = error instanceof Error ? error.message : String(error ?? '');
  const lower = rawMessage.toLowerCase();

  if (
    lower.includes('api_key_invalid') ||
    lower.includes('permission_denied') ||
    lower.includes('403') ||
    lower.includes('invalid api key')
  ) {
    return {
      status: 403,
      message:
        'Gemini API key was rejected. Please verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }

  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      message:
        'Gemini rate limit or quota reached. Please wait a moment or check your billing-enabled key in Settings > Secrets.',
    };
  }

  if (lower.includes('not_found') || lower.includes('404')) {
    return {
      status: 404,
      message: 'The configured Gemini model could not be reached. Please try again later.',
    };
  }

  return {
    status: 502,
    message: 'Unable to reach Gemini right now. Please try again in a moment.',
  };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  app.post('/api/assistant/suggest', async (req, res) => {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'AI Resume Assistant requires GEMINI_API_KEY to be configured on the server (Settings > Secrets). Scoring, keyword gap analysis, comparison, and PDF export continue to work offline.',
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const resumeText = typeof body?.resumeText === 'string' ? body.resumeText.trim() : '';
    const jobDescription =
      typeof body?.jobDescription === 'string' ? body.jobDescription.trim() : '';
    const missingKeywords = Array.isArray(body?.missingKeywords)
      ? body.missingKeywords
          .filter((item): item is string => typeof item === 'string')
          .map((item) => item.trim())
          .filter(Boolean)
          .slice(0, 40)
      : [];

    if (resumeText.length < 40) {
      res.status(400).json({
        error: 'Please provide at least 40 characters of resume text before requesting suggestions.',
      });
      return;
    }

    if (resumeText.length > MAX_RESUME_CHARS || jobDescription.length > MAX_JD_CHARS) {
      res.status(413).json({
        error: 'Resume or job description exceeds the supported length limit.',
      });
      return;
    }

    const systemInstruction = [
      'You are a careful, truthful ATS resume editor.',
      'STRICT GROUNDING RULES:',
      '1. Never invent, fabricate, or estimate metrics, job titles, employers, dates, degrees, certifications, or technologies that are not explicitly present in the candidate resume.',
      '2. For bulletImprovements, "original" must quote an actual bullet or line verbatim from the resume. "improved" may only tighten wording, use stronger action verbs, clarify structure, or surface tools/facts already stated in the resume (no fabricated numbers or placeholders like "[X]%").',
      '3. For supportedKeywordSuggestions, ONLY suggest keywords from the job description / missing list if the resume already provides direct evidence of that skill or closely related work. Quote that evidence verbatim.',
      '4. If a missing job-description keyword is NOT supported by the resume, put it in unsupportedGaps with an honest note instead of recommending adding it.',
      '5. Keep feedback concise, practical, and professional.',
    ].join('\n');

    const promptParts = [
      'Analyze the resume below and return structured improvement suggestions.',
      jobDescription
        ? `\nTARGET JOB DESCRIPTION:\n${jobDescription}`
        : '\nNo target job description was provided; focus on improving bullet clarity and impact wording strictly using facts already in the resume.',
      missingKeywords.length > 0
        ? `\nCURRENT MISSING KEYWORDS DETECTED:\n${missingKeywords.join(', ')}`
        : '',
      `\nCANDIDATE RESUME:\n${resumeText}`,
    ];

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        system_instruction: systemInstruction,
        input: promptParts.filter(Boolean).join('\n'),
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              summary: {
                type: 'string',
                description: '2-3 sentence grounded assessment of the resume.',
              },
              bulletImprovements: {
                type: 'array',
                description: 'Up to 5 grounded improvements to existing bullets.',
                items: {
                  type: 'object',
                  properties: {
                    original: {
                      type: 'string',
                      description: 'Exact verbatim bullet or line from the resume.',
                    },
                    improved: {
                      type: 'string',
                      description:
                        'Stronger rewritten version using only facts already present in the resume.',
                    },
                    rationale: {
                      type: 'string',
                      description: 'Brief reason why the revision is stronger.',
                    },
                    groundedIn: {
                      type: 'string',
                      description: 'Which stated fact or phrase in the resume supports this edit.',
                    },
                  },
                  required: ['original', 'improved', 'rationale', 'groundedIn'],
                },
              },
              supportedKeywordSuggestions: {
                type: 'array',
                description:
                  'Keywords from the job description that are directly supported by existing experience in the resume.',
                items: {
                  type: 'object',
                  properties: {
                    keyword: { type: 'string' },
                    evidenceFromResume: { type: 'string' },
                    suggestedPlacement: { type: 'string' },
                    reason: { type: 'string' },
                  },
                  required: [
                    'keyword',
                    'evidenceFromResume',
                    'suggestedPlacement',
                    'reason',
                  ],
                },
              },
              unsupportedGaps: {
                type: 'array',
                description:
                  'Job description requirements that are NOT evidenced in the resume (do not fabricate).',
                items: {
                  type: 'object',
                  properties: {
                    keyword: { type: 'string' },
                    note: { type: 'string' },
                  },
                  required: ['keyword', 'note'],
                },
              },
            },
            required: [
              'summary',
              'bulletImprovements',
              'supportedKeywordSuggestions',
              'unsupportedGaps',
            ],
          },
        },
      });

      const rawJson = interaction.output_text?.trim();
      if (!rawJson) {
        res.status(502).json({
          error: 'Gemini returned an empty response. Please try again.',
        });
        return;
      }

      const parsed = JSON.parse(rawJson) as {
        summary?: string;
        bulletImprovements?: unknown[];
        supportedKeywordSuggestions?: unknown[];
        unsupportedGaps?: unknown[];
      };

      res.json({
        model: MODEL_NAME,
        summary: typeof parsed.summary === 'string' ? parsed.summary : '',
        bulletImprovements: Array.isArray(parsed.bulletImprovements)
          ? parsed.bulletImprovements
          : [],
        supportedKeywordSuggestions: Array.isArray(parsed.supportedKeywordSuggestions)
          ? parsed.supportedKeywordSuggestions
          : [],
        unsupportedGaps: Array.isArray(parsed.unsupportedGaps)
          ? parsed.unsupportedGaps
          : [],
      });
    } catch (error) {
      // Do not log resume content or personal data.
      const mapped = mapGeminiError(error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ATS Resume Checker server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(() => {
  console.error('Failed to start server.');
  process.exit(1);
});
