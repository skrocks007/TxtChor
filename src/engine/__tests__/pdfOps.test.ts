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
} from '../pdfOps';
import { compareTexts } from '../textDiff';
import { PDFDocument } from '@cantoo/pdf-lib';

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
});
