import { describe, it, expect } from 'vitest';
import { parsePageRangeString, mergePdfs, splitPdf, addWatermark, addPageNumbers } from '../pdfOps';
import { compareTexts } from '../textDiff';
import { PDFDocument } from 'pdf-lib';

describe('PDF Engine Operations', () => {
  it('correctly parses user page range strings', () => {
    const indices = parsePageRangeString('1-3, 5, 7-9', 10);
    expect(indices).toEqual([0, 1, 2, 4, 6, 7, 8]);

    const clamped = parsePageRangeString('0, 4-15', 5);
    expect(clamped).toEqual([3, 4]);
  });

  it('merges multiple PDF buffers into a single document', async () => {
    // Create doc 1 with 1 page
    const doc1 = await PDFDocument.create();
    doc1.addPage([200, 200]);
    const buf1 = await doc1.save();

    // Create doc 2 with 2 pages
    const doc2 = await PDFDocument.create();
    doc2.addPage([200, 200]);
    doc2.addPage([200, 200]);
    const buf2 = await doc2.save();

    const mergedBytes = await mergePdfs([buf1.buffer, buf2.buffer]);
    const mergedDoc = await PDFDocument.load(mergedBytes);
    expect(mergedDoc.getPageCount()).toBe(3);
  });

  it('splits pages from a PDF document', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([100, 100]);
    doc.addPage([100, 100]);
    doc.addPage([100, 100]);
    const pdfBuf = await doc.save();

    // Extract only page 1 and page 3 (indices 0 and 2)
    const splitBytes = await splitPdf(pdfBuf.buffer, [0, 2]);
    const splitDoc = await PDFDocument.load(splitBytes);
    expect(splitDoc.getPageCount()).toBe(2);
  });

  it('applies text watermark to all pages', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([300, 300]);
    const pdfBuf = await doc.save();

    const watermarkedBytes = await addWatermark(pdfBuf.buffer, {
      text: 'CONFIDENTIAL',
      fontSize: 24,
      opacity: 0.5,
    });
    const resultDoc = await PDFDocument.load(watermarkedBytes);
    expect(resultDoc.getPageCount()).toBe(1);
    expect(watermarkedBytes.length).toBeGreaterThan(pdfBuf.length);
  });

  it('adds page numbers to a multi-page document', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([400, 600]);
    doc.addPage([400, 600]);
    const pdfBuf = await doc.save();

    const numberedBytes = await addPageNumbers(pdfBuf.buffer, {
      position: 'bottom-center',
      format: 'Page X of Y',
    });
    const resultDoc = await PDFDocument.load(numberedBytes);
    expect(resultDoc.getPageCount()).toBe(2);
    expect(numberedBytes.length).toBeGreaterThan(pdfBuf.length);
  });

  it('computes text differences correctly', () => {
    const textA = 'Line 1\nLine 2\nLine 3';
    const textB = 'Line 1\nLine Modified\nLine 3';

    const diff = compareTexts(textA, textB, 'lines');
    expect(diff.length).toBeGreaterThan(1);
    const added = diff.find((d) => d.added);
    const removed = diff.find((d) => d.removed);
    expect(added?.value.trim()).toBe('Line Modified');
    expect(removed?.value.trim()).toBe('Line 2');
  });
});
