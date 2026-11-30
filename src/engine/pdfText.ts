import * as pdfjsLib from 'pdfjs-dist';
import { ExtractedPdfText, PageTextData, SearchMatch } from './types';

// Configure the worker to use our local standalone public worker file
if (typeof window !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
}

/**
 * Extracts all text page-by-page from a PDF buffer using pdfjs-dist.
 */
export async function extractTextFromPdf(data: Uint8Array | ArrayBuffer): Promise<ExtractedPdfText> {
  const loadingTask = pdfjsLib.getDocument({
    data: data instanceof Uint8Array ? data : new Uint8Array(data),
    useSystemFonts: true,
  });

  const pdf = await loadingTask.promise;
  const numPages = pdf.numPages;
  const pages: PageTextData[] = [];
  let fullText = '';
  let totalWords = 0;
  let totalChars = 0;

  for (let i = 1; i <= numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item: any) => ('str' in item ? item.str : ''))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    const words = pageText.length > 0 ? pageText.split(/\s+/).filter(Boolean).length : 0;
    const chars = pageText.length;

    pages.push({
      pageNumber: i,
      text: pageText,
      wordCount: words,
      characterCount: chars,
    });

    fullText += (fullText.length > 0 ? '\n\n' : '') + `--- Page ${i} ---\n` + pageText;
    totalWords += words;
    totalChars += chars;
  }

  // Average reading speed is ~200-250 words per minute
  const readingTimeMinutes = Math.max(1, Math.ceil(totalWords / 200));

  return {
    totalPages: numPages,
    totalWords,
    totalCharacters: totalChars,
    readingTimeMinutes,
    pages,
    fullText,
  };
}

/**
 * Searches for occurrences of a query string across pages.
 */
export function searchTextInPdf(extracted: ExtractedPdfText, query: string): SearchMatch[] {
  if (!query.trim()) return [];
  const normalizedQuery = query.toLowerCase();
  const matches: SearchMatch[] = [];

  for (const page of extracted.pages) {
    const lines = page.text.split(/(?<=[.!?])\s+|\n/);
    lines.forEach((line, idx) => {
      if (line.toLowerCase().includes(normalizedQuery)) {
        matches.push({
          pageNumber: page.pageNumber,
          line: line.trim(),
          index: idx,
        });
      }
    });
  }

  return matches;
}

/**
 * Formats extracted text into clean markdown.
 */
export function formatAsMarkdown(extracted: ExtractedPdfText, documentName = 'Document'): string {
  let md = `# ${documentName}\n\n`;
  md += `**Total Pages:** ${extracted.totalPages} | **Word Count:** ${extracted.totalWords.toLocaleString()} | **Est. Reading Time:** ${extracted.readingTimeMinutes} min\n\n---\n\n`;

  for (const page of extracted.pages) {
    md += `## Page ${page.pageNumber}\n\n`;
    md += page.text.length > 0 ? `${page.text}\n\n` : `*[Blank Page]*\n\n`;
  }

  return md;
}
