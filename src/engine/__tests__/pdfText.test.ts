import { describe, it, expect } from 'vitest';
import { searchTextInPdf, formatAsMarkdown } from '../pdfText';
import { ExtractedPdfText } from '../types';

describe('PDF Text Engine', () => {
  const sampleExtracted: ExtractedPdfText = {
    totalPages: 2,
    totalWords: 15,
    totalCharacters: 80,
    readingTimeMinutes: 1,
    fullText: 'Hello world this is page 1.\n\n--- Page 2 ---\nSecond page with confidential keyword.',
    pages: [
      {
        pageNumber: 1,
        text: 'Hello world this is page 1.',
        wordCount: 6,
        characterCount: 27,
      },
      {
        pageNumber: 2,
        text: 'Second page with confidential keyword.',
        wordCount: 5,
        characterCount: 38,
      },
    ],
  };

  it('searches for occurrences and identifies page number', () => {
    const hits = searchTextInPdf(sampleExtracted, 'confidential');
    expect(hits.length).toBe(1);
    expect(hits[0].pageNumber).toBe(2);
    expect(hits[0].line).toContain('confidential');
  });

  it('returns empty array when search query is empty', () => {
    const hits = searchTextInPdf(sampleExtracted, '');
    expect(hits).toEqual([]);
  });

  it('formats extracted text into markdown with metadata header', () => {
    const md = formatAsMarkdown(sampleExtracted, 'Invoice.pdf');
    expect(md).toContain('# Invoice.pdf');
    expect(md).toContain('**Total Pages:** 2');
    expect(md).toContain('## Page 1');
    expect(md).toContain('## Page 2');
  });
});
