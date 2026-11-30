import { describe, it, expect } from 'vitest';
import {
  parsePageRangeString,
  mergePdfs,
  splitPdf,
  rotatePdf,
  removePages,
  protectPdf,
  unlockPdf,
  changeMetadata,
  getDetailedPdfInfo,
  scalePdfPages,
  nUpLayout,
  cropPdfPages,
  textToPdf,
  flattenPdf,
  compressPdf,
  addWatermark,
  addPageNumbers,
  pdfToSinglePage,
  sanitizePdf,
  redactPdf,
  repairPdf,
  autoRenamePdf,
} from '../pdfOps';
import { compareTexts } from '../textDiff';
import { PDFDocument } from '@cantoo/pdf-lib';

async function createTestPdf(pageCount = 1, width = 400, height = 600): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pageCount; i++) {
    const page = doc.addPage([width, height]);
    // Ensure content stream exists
    page.drawText(`Page ${i + 1}`, { x: 50, y: 50, size: 12 });
  }
  return await doc.save();
}

describe('PDF Engine Extended Operations', () => {
  it('correctly parses user page range strings', () => {
    const indices = parsePageRangeString('1-3, 5, 7-9', 10);
    expect(indices).toEqual([0, 1, 2, 4, 6, 7, 8]);
  });

  it('merges multiple PDF buffers into a single document', async () => {
    const doc1 = await PDFDocument.create();
    doc1.addPage([200, 200]);
    const buf1 = await doc1.save();

    const doc2 = await PDFDocument.create();
    doc2.addPage([200, 200]);
    doc2.addPage([200, 200]);
    const buf2 = await doc2.save();

    const mergedBytes = await mergePdfs([buf1, buf2]);
    const mergedDoc = await PDFDocument.load(mergedBytes);
    expect(mergedDoc.getPageCount()).toBe(3);
  });

  it('rotates pages by 90 degrees', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([200, 200]);
    const buf = await doc.save();

    const rotatedBytes = await rotatePdf(buf, 90);
    const rotatedDoc = await PDFDocument.load(rotatedBytes);
    expect(rotatedDoc.getPage(0).getRotation().angle).toBe(90);
  });

  it('removes specific pages from a document', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([200, 200]); // 0
    doc.addPage([200, 200]); // 1
    doc.addPage([200, 200]); // 2
    const buf = await doc.save();

    const result = await removePages(buf, [1]);
    const resultDoc = await PDFDocument.load(result);
    expect(resultDoc.getPageCount()).toBe(2);
  });

  it('updates metadata and reads detailed info', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([200, 200]);
    const buf = await doc.save();

    const updated = await changeMetadata(buf, {
      title: 'TxtChor Super Doc',
      author: 'Agent',
      subject: 'Architecture',
    });

    const info = await getDetailedPdfInfo(updated);
    expect(info.title).toBe('TxtChor Super Doc');
    expect(info.author).toBe('Agent');
    expect(info.subject).toBe('Architecture');
  });

  it('scales pages to standard sizes (A4)', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([100, 100]);
    const buf = await doc.save();

    const scaled = await scalePdfPages(buf, 'A4');
    const scaledDoc = await PDFDocument.load(scaled);
    const size = scaledDoc.getPage(0).getSize();
    expect(size.width).toBeCloseTo(595.28, 1);
    expect(size.height).toBeCloseTo(841.89, 1);
  });

  it('generates 2-Up imposition layout', async () => {
    const doc = await PDFDocument.create();
    const p1 = doc.addPage([300, 400]);
    p1.drawText('Page 1');
    const p2 = doc.addPage([300, 400]);
    p2.drawText('Page 2');
    const buf = await doc.save();

    const nUp = await nUpLayout(buf, 2);
    const nUpDoc = await PDFDocument.load(nUp);
    expect(nUpDoc.getPageCount()).toBe(1); // 2 pages combined on 1 sheet
  });

  it('converts raw text into a valid multi-page PDF', async () => {
    const text = 'Paragraph 1: Welcome to TxtChor.\nParagraph 2: Fast client-side PDF manipulation.';
    const pdfBytes = await textToPdf(text, 'My Generated Document');
    const doc = await PDFDocument.load(pdfBytes);
    expect(doc.getPageCount()).toBeGreaterThanOrEqual(1);
  });

  it('flattens and compresses a PDF', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([200, 200]);
    const buf = await doc.save();

    const flattened = await flattenPdf(buf);
    expect(flattened.length).toBeGreaterThan(0);

    const compressed = await compressPdf(buf);
    expect(compressed.length).toBeGreaterThan(0);
  });

  it('protects and unlocks a PDF with password', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([200, 200]);
    const buf = await doc.save();

    const protectedBytes = await protectPdf(buf, 'secret123');
    expect(protectedBytes.length).toBeGreaterThan(0);

    const unlocked = await unlockPdf(protectedBytes, 'secret123');
    const unlockedDoc = await PDFDocument.load(unlocked, { ignoreEncryption: true });
    expect(unlockedDoc.getPageCount()).toBe(1);
  });

  it('adds watermark and page numbers', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([300, 300]);
    const buf = await doc.save();

    const watermarked = await addWatermark(buf, { text: 'STAMP' });
    const numbered = await addPageNumbers(watermarked, {
      position: 'bottom-center',
      format: 'Page X of Y',
    });
    const finalDoc = await PDFDocument.load(numbered);
    expect(finalDoc.getPageCount()).toBe(1);
  });

  it('diffs text accurately', () => {
    const diff = compareTexts('Line 1\nLine 2', 'Line 1\nLine Modified');
    expect(diff.some((d) => d.added)).toBe(true);
    expect(diff.some((d) => d.removed)).toBe(true);
  });

  it('combines pages into a continuous single page', async () => {
    const doc1 = await createTestPdf(3);
    const single = await pdfToSinglePage(doc1);
    const parsed = await PDFDocument.load(single);
    expect(parsed.getPageCount()).toBe(1);
    const page = parsed.getPage(0);
    expect(page.getHeight()).toBe(600 * 3);
  });

  it('sanitizes metadata from a PDF', async () => {
    const doc1 = await createTestPdf(1);
    const sanitized = await sanitizePdf(doc1);
    const parsed = await PDFDocument.load(sanitized);
    expect(parsed.getTitle()).toBe('');
    expect(parsed.getAuthor()).toBe('');
  });

  it('applies redaction boxes to a PDF', async () => {
    const doc1 = await createTestPdf(1);
    const redacted = await redactPdf(doc1, [{ pageIndex: 0, x: 50, y: 50, width: 200, height: 40 }]);
    const parsed = await PDFDocument.load(redacted);
    expect(parsed.getPageCount()).toBe(1);
  });

  it('repairs PDF and recovers valid structure', async () => {
    const doc1 = await createTestPdf(2);
    const repaired = await repairPdf(doc1);
    const parsed = await PDFDocument.load(repaired);
    expect(parsed.getPageCount()).toBe(2);
  });

  it('auto-renames PDF intelligently based on content', async () => {
    const textPdf = await textToPdf('Annual Financial Report 2026\nConfidential data inside');
    const newName = await autoRenamePdf(textPdf, 'unknown.pdf');
    expect(newName).toContain('Annual');
  });
});
