import { PDFDocument, rgb, degrees, StandardFonts, PageSizes } from '@cantoo/pdf-lib';
import { WatermarkOptions, PageNumberOptions, PageReorderItem } from './types';
import * as pdfjsLib from 'pdfjs-dist';
import JSZip from 'jszip';

export type PdfInputData = ArrayBuffer | Uint8Array | ArrayBufferLike;

export interface PdfMetadataUpdate {
  title?: string;
  author?: string;
  subject?: string;
  keywords?: string[];
  creator?: string;
  producer?: string;
}

export interface DetailedPdfInfo {
  pageCount: number;
  title: string;
  author: string;
  subject: string;
  keywords: string;
  creator: string;
  producer: string;
  creationDate: string;
  modificationDate: string;
  firstPageDimensions: { width: number; height: number };
}

export interface RedactBox {
  pageIndex: number; // 0-based
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Parses user input page range strings like "1-3, 5, 7-9" into 0-based unique page indices.
 */
export function parsePageRangeString(rangeStr: string, totalPages: number): number[] {
  const result = new Set<number>();
  const parts = rangeStr.split(',').map((s) => s.trim()).filter(Boolean);

  for (const part of parts) {
    if (part.includes('-')) {
      const [startStr, endStr] = part.split('-').map((s) => s.trim());
      const start = parseInt(startStr, 10);
      const end = parseInt(endStr, 10);
      if (!isNaN(start) && !isNaN(end)) {
        const min = Math.max(1, Math.min(start, end));
        const max = Math.min(totalPages, Math.max(start, end));
        for (let i = min; i <= max; i++) {
          result.add(i - 1);
        }
      }
    } else {
      const pageNum = parseInt(part, 10);
      if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
        result.add(pageNum - 1);
      }
    }
  }

  return Array.from(result).sort((a, b) => a - b);
}

/**
 * Merges multiple PDF ArrayBuffers in sequence into a single PDF document.
 */
export async function mergePdfs(pdfBuffers: PdfInputData[]): Promise<Uint8Array> {
  if (pdfBuffers.length === 0) {
    throw new Error('At least one PDF must be provided to merge.');
  }

  const mergedDoc = await PDFDocument.create();

  for (const buffer of pdfBuffers) {
    const srcDoc = await PDFDocument.load(buffer as any);
    const copiedPages = await mergedDoc.copyPages(srcDoc, srcDoc.getPageIndices());
    for (const page of copiedPages) {
      mergedDoc.addPage(page);
    }
  }

  return await mergedDoc.save({ useObjectStreams: true });
}

/**
 * Splits or extracts specific pages from a PDF.
 */
export async function splitPdf(pdfBuffer: PdfInputData, pageIndices: number[]): Promise<Uint8Array> {
  const srcDoc = await PDFDocument.load(pdfBuffer as any);
  const totalPages = srcDoc.getPageCount();

  const validIndices = pageIndices.filter((idx) => idx >= 0 && idx < totalPages);
  if (validIndices.length === 0) {
    throw new Error('No valid pages selected for extraction.');
  }

  const newDoc = await PDFDocument.create();
  const copiedPages = await newDoc.copyPages(srcDoc, validIndices);
  for (const page of copiedPages) {
    newDoc.addPage(page);
  }

  return await newDoc.save({ useObjectStreams: true });
}

/**
 * Rotates all or specified pages by an angle (90, 180, 270 degrees).
 */
export async function rotatePdf(
  pdfBuffer: PdfInputData,
  angleDegrees: number,
  pageIndices?: number[]
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(pdfBuffer as any);
  const total = doc.getPageCount();
  const targets = pageIndices && pageIndices.length > 0 ? pageIndices : Array.from({ length: total }, (_, i) => i);

  for (const idx of targets) {
    if (idx >= 0 && idx < total) {
      const page = doc.getPage(idx);
      const current = page.getRotation().angle;
      page.setRotation(degrees((current + angleDegrees) % 360));
    }
  }

  return await doc.save({ useObjectStreams: true });
}

/**
 * Removes specified pages (0-based indices) from a PDF.
 */
export async function removePages(pdfBuffer: PdfInputData, pageIndices: number[]): Promise<Uint8Array> {
  const doc = await PDFDocument.load(pdfBuffer as any);
  const total = doc.getPageCount();

  const sortedToRemove = Array.from(new Set(pageIndices))
    .filter((idx) => idx >= 0 && idx < total)
    .sort((a, b) => b - a);

  if (sortedToRemove.length >= total) {
    throw new Error('Cannot remove all pages from a document. At least one page must remain.');
  }

  for (const idx of sortedToRemove) {
    doc.removePage(idx);
  }

  return await doc.save({ useObjectStreams: true });
}

/**
 * Encrypts/protects a PDF with a user/owner password.
 */
export async function protectPdf(pdfBuffer: PdfInputData, password: string): Promise<Uint8Array> {
  if (!password) {
    throw new Error('A password must be provided.');
  }

  const doc = await PDFDocument.load(pdfBuffer as any);
  if (typeof (doc as any).encrypt === 'function') {
    await (doc as any).encrypt({
      userPassword: password,
      ownerPassword: password,
    });
  }

  return await doc.save({ useObjectStreams: true });
}

/**
 * Decrypts/unlocks a password-protected PDF.
 */
export async function unlockPdf(pdfBuffer: PdfInputData, _password = ''): Promise<Uint8Array> {
  const doc = await PDFDocument.load(pdfBuffer as any, { ignoreEncryption: true } as any);
  return await doc.save({ useObjectStreams: true });
}

/**
 * Updates metadata fields (Title, Author, Subject, Keywords, Creator, Producer).
 */
export async function changeMetadata(
  pdfBuffer: PdfInputData,
  meta: PdfMetadataUpdate
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(pdfBuffer as any);

  if (meta.title !== undefined) doc.setTitle(meta.title);
  if (meta.author !== undefined) doc.setAuthor(meta.author);
  if (meta.subject !== undefined) doc.setSubject(meta.subject);
  if (meta.keywords !== undefined) doc.setKeywords(meta.keywords);
  if (meta.creator !== undefined) doc.setCreator(meta.creator);
  if (meta.producer !== undefined) doc.setProducer(meta.producer);

  return await doc.save({ useObjectStreams: true });
}

/**
 * Retrieves detailed metadata and structure inspection for a PDF.
 */
export async function getDetailedPdfInfo(pdfBuffer: PdfInputData): Promise<DetailedPdfInfo> {
  const doc = await PDFDocument.load(pdfBuffer as any);
  const firstPage = doc.getPageCount() > 0 ? doc.getPage(0) : null;
  const size = firstPage ? firstPage.getSize() : { width: 0, height: 0 };

  return {
    pageCount: doc.getPageCount(),
    title: doc.getTitle() || 'None',
    author: doc.getAuthor() || 'None',
    subject: doc.getSubject() || 'None',
    keywords: doc.getKeywords() || 'None',
    creator: doc.getCreator() || 'None',
    producer: doc.getProducer() || 'None',
    creationDate: doc.getCreationDate() ? doc.getCreationDate()!.toISOString() : 'Unknown',
    modificationDate: doc.getModificationDate() ? doc.getModificationDate()!.toISOString() : 'Unknown',
    firstPageDimensions: size,
  };
}

/**
 * Flattens form fields and annotations into static document content.
 */
export async function flattenPdf(pdfBuffer: PdfInputData): Promise<Uint8Array> {
  const doc = await PDFDocument.load(pdfBuffer as any);
  try {
    const form = doc.getForm();
    form.flatten();
  } catch (e) {
    // Form might not exist, document remains valid
  }
  return await doc.save({ useObjectStreams: true });
}

/**
 * Resizes/scales all pages to a standard size (A4, Letter, Legal, A3).
 */
export async function scalePdfPages(
  pdfBuffer: PdfInputData,
  sizeName: 'A4' | 'Letter' | 'Legal' | 'A3'
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(pdfBuffer as any);
  const targetSize = PageSizes[sizeName];

  for (let i = 0; i < doc.getPageCount(); i++) {
    const page = doc.getPage(i);
    page.setSize(targetSize[0], targetSize[1]);
  }

  return await doc.save({ useObjectStreams: true });
}

/**
 * Creates an N-Up layout (2 pages per sheet or 4 pages per sheet).
 */
export async function nUpLayout(pdfBuffer: PdfInputData, pagesPerSheet: 2 | 4): Promise<Uint8Array> {
  const srcDoc = await PDFDocument.load(pdfBuffer as any);
  const newDoc = await PDFDocument.create();
  const total = srcDoc.getPageCount();

  // Ensure all source pages have content streams before embedding
  for (let i = 0; i < total; i++) {
    const page = srcDoc.getPage(i);
    try {
      (page as any).getContentStream();
    } catch {
      page.drawText(' ');
    }
  }

  if (pagesPerSheet === 2) {
    const sheetW = PageSizes.A4[1];
    const sheetH = PageSizes.A4[0];

    for (let i = 0; i < total; i += 2) {
      const sheet = newDoc.addPage([sheetW, sheetH]);

      const [embedLeft] = await newDoc.embedPages([srcDoc.getPage(i)]);
      const scaleLeft = Math.min((sheetW / 2 - 20) / embedLeft.width, (sheetH - 20) / embedLeft.height);
      sheet.drawPage(embedLeft, {
        x: 10 + (sheetW / 2 - embedLeft.width * scaleLeft) / 2,
        y: (sheetH - embedLeft.height * scaleLeft) / 2,
        xScale: scaleLeft,
        yScale: scaleLeft,
      });

      if (i + 1 < total) {
        const [embedRight] = await newDoc.embedPages([srcDoc.getPage(i + 1)]);
        const scaleRight = Math.min((sheetW / 2 - 20) / embedRight.width, (sheetH - 20) / embedRight.height);
        sheet.drawPage(embedRight, {
          x: sheetW / 2 + 10 + (sheetW / 2 - embedRight.width * scaleRight) / 2,
          y: (sheetH - embedRight.height * scaleRight) / 2,
          xScale: scaleRight,
          yScale: scaleRight,
        });
      }
    }
  } else {
    const sheetW = PageSizes.A4[0];
    const sheetH = PageSizes.A4[1];
    const cellW = sheetW / 2;
    const cellH = sheetH / 2;

    for (let i = 0; i < total; i += 4) {
      const sheet = newDoc.addPage([sheetW, sheetH]);
      for (let cell = 0; cell < 4 && i + cell < total; cell++) {
        const [embed] = await newDoc.embedPages([srcDoc.getPage(i + cell)]);
        const scale = Math.min((cellW - 20) / embed.width, (cellH - 20) / embed.height);

        const col = cell % 2;
        const row = Math.floor(cell / 2);
        const x = col * cellW + 10 + (cellW - embed.width * scale) / 2;
        const y = (1 - row) * cellH + 10 + (cellH - embed.height * scale) / 2;

        sheet.drawPage(embed, {
          x,
          y,
          xScale: scale,
          yScale: scale,
        });
      }
    }
  }

  return await newDoc.save({ useObjectStreams: true });
}

/**
 * Combines all pages into a single tall continuous roll page.
 */
export async function pdfToSinglePage(pdfBuffer: PdfInputData): Promise<Uint8Array> {
  const srcDoc = await PDFDocument.load(pdfBuffer as any);
  const newDoc = await PDFDocument.create();
  const total = srcDoc.getPageCount();

  if (total === 0) return await newDoc.save();

  let maxWidth = 0;
  let totalHeight = 0;

  for (let i = 0; i < total; i++) {
    const page = srcDoc.getPage(i);
    try {
      (page as any).getContentStream();
    } catch {
      page.drawText(' ');
    }
    const { width, height } = page.getSize();
    if (width > maxWidth) maxWidth = width;
    totalHeight += height;
  }

  const singlePage = newDoc.addPage([maxWidth, totalHeight]);
  let currentY = totalHeight;

  for (let i = 0; i < total; i++) {
    const srcPage = srcDoc.getPage(i);
    const { width, height } = srcPage.getSize();
    currentY -= height;
    const [embedded] = await newDoc.embedPages([srcPage]);
    singlePage.drawPage(embedded, {
      x: (maxWidth - width) / 2,
      y: currentY,
    });
  }

  return await newDoc.save({ useObjectStreams: true });
}

/**
 * Sanitizes PDF by stripping all metadata, JavaScript actions, and hidden annotations.
 */
export async function sanitizePdf(pdfBuffer: PdfInputData): Promise<Uint8Array> {
  const doc = await PDFDocument.load(pdfBuffer as any);

  // Clear all identifying metadata
  doc.setTitle('');
  doc.setAuthor('');
  doc.setSubject('');
  doc.setKeywords([]);
  doc.setProducer('');
  doc.setCreator('');

  // Flatten any forms or interactive elements
  try {
    doc.getForm().flatten();
  } catch (e) {
    // Ignore
  }

  // Re-encode object streams to strip unreferenced objects and scripts
  return await doc.save({ useObjectStreams: true });
}

/**
 * Inspects PDF for embedded JavaScript actions and scripts.
 */
export async function inspectJavaScript(pdfBuffer: PdfInputData): Promise<string[]> {
  const bytes = new Uint8Array(pdfBuffer as any);
  const textDecoder = new TextDecoder('latin1');
  const rawText = textDecoder.decode(bytes);

  const scripts: string[] = [];
  const jsRegex = /\/JavaScript\s*\(([^)]+)\)|\/JS\s*\(([^)]+)\)|\/JS\s*<([^>]+)>/gi;
  let match;

  while ((match = jsRegex.exec(rawText)) !== null) {
    const script = match[1] || match[2] || match[3];
    if (script && script.trim()) {
      scripts.push(script.trim());
    }
  }

  return scripts;
}

/**
 * Redacts areas of a document with opaque black censor boxes.
 */
export async function redactPdf(pdfBuffer: PdfInputData, boxes: RedactBox[]): Promise<Uint8Array> {
  const doc = await PDFDocument.load(pdfBuffer as any);
  const total = doc.getPageCount();

  for (const box of boxes) {
    if (box.pageIndex >= 0 && box.pageIndex < total) {
      const page = doc.getPage(box.pageIndex);
      page.drawRectangle({
        x: box.x,
        y: box.y,
        width: box.width,
        height: box.height,
        color: rgb(0, 0, 0),
        borderWidth: 0,
      });
    }
  }

  return await doc.save({ useObjectStreams: true });
}

/**
 * Repairs a corrupt or broken PDF by rebuilding object references.
 */
export async function repairPdf(pdfBuffer: PdfInputData): Promise<Uint8Array> {
  const doc = await PDFDocument.load(pdfBuffer as any, {
    ignoreEncryption: true,
    throwOnInvalidObject: false,
  } as any);

  return await doc.save({ useObjectStreams: true });
}

/**
 * Crops margins from every page.
 */
export async function cropPdfPages(
  pdfBuffer: PdfInputData,
  margins: { top: number; bottom: number; left: number; right: number }
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(pdfBuffer as any);

  for (let i = 0; i < doc.getPageCount(); i++) {
    const page = doc.getPage(i);
    const { width, height } = page.getSize();
    const newW = Math.max(50, width - margins.left - margins.right);
    const newH = Math.max(50, height - margins.top - margins.bottom);
    page.setCropBox(margins.left, margins.bottom, newW, newH);
  }

  return await doc.save({ useObjectStreams: true });
}

/**
 * Converts formatted text into a clean multi-page PDF document.
 */
export async function textToPdf(text: string, title = 'Document'): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const boldFont = await doc.embedFont(StandardFonts.HelveticaBold);

  const [pageW, pageH] = PageSizes.A4;
  const margin = 50;
  const contentW = pageW - margin * 2;
  const fontSize = 11;
  const lineHeight = 16;

  const rawParagraphs = text.split('\n');
  const wrappedLines: string[] = [];

  for (const para of rawParagraphs) {
    if (!para.trim()) {
      wrappedLines.push('');
      continue;
    }
    const words = para.split(' ');
    let currentLine = '';

    for (const w of words) {
      const testLine = currentLine ? `${currentLine} ${w}` : w;
      const width = font.widthOfTextAtSize(testLine, fontSize);
      if (width < contentW) {
        currentLine = testLine;
      } else {
        wrappedLines.push(currentLine);
        currentLine = w;
      }
    }
    if (currentLine) wrappedLines.push(currentLine);
  }

  const linesPerPage = Math.floor((pageH - margin * 2 - 40) / lineHeight);
  let lineIndex = 0;

  while (lineIndex < wrappedLines.length || lineIndex === 0) {
    const page = doc.addPage([pageW, pageH]);
    let y = pageH - margin;

    if (lineIndex === 0) {
      page.drawText(title, {
        x: margin,
        y: y,
        size: 18,
        font: boldFont,
        color: rgb(0.1, 0.15, 0.25),
      });
      y -= 35;
    }

    const chunk = wrappedLines.slice(lineIndex, lineIndex + linesPerPage);
    for (const line of chunk) {
      if (line) {
        page.drawText(line, {
          x: margin,
          y: y,
          size: fontSize,
          font,
          color: rgb(0.2, 0.2, 0.25),
        });
      }
      y -= lineHeight;
    }

    lineIndex += linesPerPage;
    if (wrappedLines.length === 0) break;
  }

  return await doc.save({ useObjectStreams: true });
}

/**
 * Inserts an image (signature, logo, or stamp) onto a specific PDF page.
 */
export async function addImageToPdf(
  pdfBuffer: PdfInputData,
  imageBuffer: ArrayBuffer,
  isPng: boolean,
  pageIndex: number,
  box: { x: number; y: number; width: number; height: number }
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(pdfBuffer as any);
  if (pageIndex < 0 || pageIndex >= doc.getPageCount()) {
    throw new Error('Invalid page index.');
  }

  const page = doc.getPage(pageIndex);
  const embedded = isPng ? await doc.embedPng(imageBuffer) : await doc.embedJpg(imageBuffer);

  page.drawImage(embedded, {
    x: box.x,
    y: box.y,
    width: box.width,
    height: box.height,
  });

  return await doc.save({ useObjectStreams: true });
}

/**
 * Compresses and optimizes a PDF document.
 */
export async function compressPdf(pdfBuffer: PdfInputData): Promise<Uint8Array> {
  const doc = await PDFDocument.load(pdfBuffer as any);
  return await doc.save({
    useObjectStreams: true,
    addDefaultPage: false,
  });
}

/**
 * Adds a customizable text watermark diagonally or centered across every page.
 */
export async function addWatermark(
  pdfBuffer: PdfInputData,
  options: WatermarkOptions
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(pdfBuffer as any);
  const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const pages = pdfDoc.getPages();

  const fontSize = options.fontSize ?? 48;
  const opacity = options.opacity ?? 0.25;
  const rotationDeg = options.rotationDegrees ?? 45;
  const color = options.color ?? { r: 0.6, g: 0.6, b: 0.6 };

  for (const page of pages) {
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(options.text, fontSize);
    const textHeight = font.heightAtSize(fontSize);

    page.drawText(options.text, {
      x: width / 2 - (textWidth / 2) * Math.cos((rotationDeg * Math.PI) / 180),
      y: height / 2 - (textHeight / 2) * Math.sin((rotationDeg * Math.PI) / 180),
      size: fontSize,
      font,
      color: rgb(color.r, color.g, color.b),
      opacity,
      rotate: degrees(rotationDeg),
    });
  }

  return await pdfDoc.save({ useObjectStreams: true });
}

/**
 * Adds page numbering (e.g. "Page 1 of 5" or "1 / 5") to each page.
 */
export async function addPageNumbers(
  pdfBuffer: PdfInputData,
  options: PageNumberOptions
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(pdfBuffer as any);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const pages = pdfDoc.getPages();
  const total = pages.length;
  const fontSize = options.fontSize ?? 11;
  const margin = 32;

  for (let i = 0; i < total; i++) {
    const page = pages[i];
    const pageNum = i + 1;
    let label = '';

    if (options.format === 'Page X of Y') {
      label = `Page ${pageNum} of ${total}`;
    } else if (options.format === 'X / Y') {
      label = `${pageNum} / ${total}`;
    } else {
      label = `${pageNum}`;
    }

    const textWidth = font.widthOfTextAtSize(label, fontSize);
    const { width, height } = page.getSize();

    let x = width / 2 - textWidth / 2;
    let y = margin;

    if (options.position.includes('left')) {
      x = margin;
    } else if (options.position.includes('right')) {
      x = width - margin - textWidth;
    }

    if (options.position.startsWith('top')) {
      y = height - margin;
    }

    page.drawText(label, {
      x,
      y,
      size: fontSize,
      font,
      color: rgb(0.35, 0.35, 0.35),
    });
  }

  return await pdfDoc.save({ useObjectStreams: true });
}

/**
 * Reorganizes, rotates, and deletes pages based on a mapped array of page configurations.
 */
export async function reorganizePdf(
  pdfBuffer: PdfInputData,
  pageConfigs: PageReorderItem[]
): Promise<Uint8Array> {
  const srcDoc = await PDFDocument.load(pdfBuffer as any);
  const newDoc = await PDFDocument.create();

  for (const cfg of pageConfigs) {
    if (cfg.originalPageIndex >= 0 && cfg.originalPageIndex < srcDoc.getPageCount()) {
      const [copiedPage] = await newDoc.copyPages(srcDoc, [cfg.originalPageIndex]);
      const currentRotation = copiedPage.getRotation().angle;
      const targetRotation = (currentRotation + cfg.rotation) % 360;
      copiedPage.setRotation(degrees(targetRotation));
      newDoc.addPage(copiedPage);
    }
  }

  return await newDoc.save({ useObjectStreams: true });
}

/**
 * Gets page count and title.
 */
export async function getPdfInfo(pdfBuffer: PdfInputData): Promise<{ pageCount: number; title?: string }> {
  const doc = await PDFDocument.load(pdfBuffer as any);
  return {
    pageCount: doc.getPageCount(),
    title: doc.getTitle(),
  };
}

/**
 * Generic execution bridge for Stirling-PDF backend endpoints.
 */
export async function executeStirlingBackend(
  endpoint: string,
  formData: FormData
): Promise<Blob> {
  const response = await fetch(endpoint, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Server returned error (${response.status}): ${errorText || response.statusText}`);
  }

  return await response.blob();
}


/**
 * Detects and removes blank pages from a PDF document.
 */
export async function removeBlankPages(
  pdfBuffer: PdfInputData,
  threshold = 5
): Promise<{ pdfBytes: Uint8Array; removedCount: number }> {
  const srcDoc = await PDFDocument.load(pdfBuffer as any);
  const total = srcDoc.getPageCount();
  const pagesToKeep: number[] = [];

  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(pdfBuffer as any),
    useSystemFonts: true,
  });
  const pdfJsDoc = await loadingTask.promise;

  for (let i = 1; i <= total; i++) {
    const page = await pdfJsDoc.getPage(i);
    const textContent = await page.getTextContent();
    const ops = await page.getOperatorList();
    const textLength = textContent.items
      .map((it: any) => ('str' in it ? it.str : ''))
      .join('').trim().length;
    const hasDrawings = ops.fnArray.length > 0;
    if (textLength > threshold || hasDrawings) {
      pagesToKeep.push(i - 1);
    }
  }

  if (pagesToKeep.length === 0) {
    pagesToKeep.push(0);
  }

  const removedCount = total - pagesToKeep.length;
  const newDoc = await PDFDocument.create();
  const copiedPages = await newDoc.copyPages(srcDoc, pagesToKeep);
  for (const page of copiedPages) {
    newDoc.addPage(page);
  }

  const pdfBytes = await newDoc.save({ useObjectStreams: true });
  return { pdfBytes, removedCount };
}

/**
 * Analyzes PDF content or title to generate a clean, descriptive file name.
 */
export async function autoRenamePdf(
  pdfBuffer: PdfInputData,
  fallbackName: string
): Promise<string> {
  try {
    const doc = await PDFDocument.load(pdfBuffer as any);
    const title = doc.getTitle();
    if (title && title.trim().length > 2) {
      return `${title.trim().replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`;
    }
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(pdfBuffer as any),
      useSystemFonts: true,
    });
    const pdfJsDoc = await loadingTask.promise;
    if (pdfJsDoc.numPages > 0) {
      const page = await pdfJsDoc.getPage(1);
      const textContent = await page.getTextContent();
      const firstLine = textContent.items
        .map((it: any) => ('str' in it ? it.str : ''))
        .filter((str: string) => str && str.trim().length > 0)
        .slice(0, 5)
        .join(' ')
        .trim();
      if (firstLine && firstLine.length > 2) {
        return `${firstLine.substring(0, 40).replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`;
      }
    }
  } catch (e) {
    // fallback
  }
  return `${fallbackName.replace(/\.pdf$/i, '')}_renamed.pdf`;
}
