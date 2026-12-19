export interface ParsedFileResult {
  text: string;
  fileName: string;
  fileType: 'pdf' | 'docx' | 'text';
  pageCount?: number;
  sizeBytes: number;
}

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export async function parseResumeFile(file: File): Promise<ParsedFileResult> {
  if (file.size === 0) {
    throw new Error('The selected file is empty (0 bytes). Please upload a valid resume.');
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error('File exceeds the 10 MB size limit. Please upload a smaller resume.');
  }

  const lowerName = file.name.toLowerCase();

  if (lowerName.endsWith('.pdf') || file.type === 'application/pdf') {
    return parsePdf(file);
  }

  if (
    lowerName.endsWith('.docx') ||
    file.type ===
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    return parseDocx(file);
  }

  if (
    lowerName.endsWith('.txt') ||
    lowerName.endsWith('.md') ||
    file.type.startsWith('text/')
  ) {
    const raw = await file.text();
    const text = normalizeWhitespace(raw);
    if (text.length < 20) {
      throw new Error(
        'The uploaded text file is empty or too short to analyze. Please upload a complete resume or paste at least 20 characters.'
      );
    }
    return {
      text,
      fileName: file.name,
      fileType: 'text',
      sizeBytes: file.size,
    };
  }

  if (lowerName.endsWith('.doc')) {
    throw new Error(
      'Legacy binary .doc files are not supported in the browser. Please re-save your resume as .docx or .pdf and upload again.'
    );
  }

  throw new Error(
    'Unsupported file format. Please upload a PDF, DOCX, or TXT resume file.'
  );
}

async function parsePdf(file: File): Promise<ParsedFileResult> {
  const arrayBuffer = await file.arrayBuffer();
  const headerBytes = new Uint8Array(arrayBuffer.slice(0, 5));
  const header = String.fromCharCode(...headerBytes);
  if (!header.startsWith('%PDF')) {
    throw new Error(
      'This file does not appear to be a valid PDF document. Please check the file or upload a DOCX/TXT copy.'
    );
  }

  const [pdfjsLib, { default: pdfWorkerUrl }] = await Promise.all([
    import('pdfjs-dist/legacy/build/pdf.mjs'),
    import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'),
  ]);
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

  let pdf;
  try {
    const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
    pdf = await loadingTask.promise;
  } catch (err) {
    const msg = err instanceof Error ? err.message.toLowerCase() : '';
    if (msg.includes('password')) {
      throw new Error(
        'This PDF is password-protected. Please remove the password or paste your resume text directly.'
      );
    }
    throw new Error(
      'Could not open this PDF file. It may be corrupted—try re-exporting it as PDF or uploading a DOCX/TXT version.'
    );
  }

  if (pdf.numPages === 0) {
    throw new Error('This PDF contains no pages.');
  }

  const pageTexts: string[] = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();

    const linesMap = new Map<number, Array<{ x: number; str: string }>>();

    for (const item of content.items) {
      if (!('str' in item)) continue;
      const text = item.str;
      if (!text.trim()) continue;
      const y = Math.round(item.transform[5] / 3) * 3;
      const x = item.transform[4];
      const existing = linesMap.get(y) ?? [];
      existing.push({ x, str: text });
      linesMap.set(y, existing);
    }

    const sortedYs = Array.from(linesMap.keys()).sort((a, b) => b - a);
    const pageLines = sortedYs.map((y) => {
      const items = (linesMap.get(y) ?? []).sort((a, b) => a.x - b.x);
      return items.map((i) => i.str).join(' ').replace(/\s+/g, ' ').trim();
    });

    pageTexts.push(pageLines.join('\n'));
  }

  const combined = normalizeWhitespace(pageTexts.join('\n\n'));
  if (combined.length < 30) {
    throw new Error(
      'No selectable text was found in this PDF. It appears to be scanned or image-based—please export a text-based PDF (not an image scan), upload a DOCX file, or paste your resume text.'
    );
  }

  return {
    text: combined,
    fileName: file.name,
    fileType: 'pdf',
    pageCount: pdf.numPages,
    sizeBytes: file.size,
  };
}

async function parseDocx(file: File): Promise<ParsedFileResult> {
  const arrayBuffer = await file.arrayBuffer();
  const signature = new Uint8Array(arrayBuffer.slice(0, 2));
  // DOCX files are ZIP archives starting with "PK"
  if (signature[0] !== 0x50 || signature[1] !== 0x4b) {
    throw new Error(
      'This file does not appear to be a valid DOCX archive. Please re-save it as .docx or upload a PDF/TXT copy.'
    );
  }

  const mammothModule = await import('mammoth');
  const mammoth = mammothModule.default ?? mammothModule;

  let extracted = '';
  try {
    const result = await mammoth.extractRawText({ arrayBuffer });
    extracted = result.value;
  } catch {
    throw new Error(
      'Could not extract text from this DOCX file. Try saving a fresh copy or pasting your resume text directly.'
    );
  }

  const text = normalizeWhitespace(extracted);
  if (text.length < 20) {
    throw new Error(
      'This DOCX file appears to be empty or contains only images. Please upload a text-based resume or paste your text directly.'
    );
  }

  return {
    text,
    fileName: file.name,
    fileType: 'docx',
    sizeBytes: file.size,
  };
}

function normalizeWhitespace(input: string): string {
  return input
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
