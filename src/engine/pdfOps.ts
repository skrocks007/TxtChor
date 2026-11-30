import { PDFDocument, rgb, degrees, StandardFonts } from 'pdf-lib';
import { WatermarkOptions, PageNumberOptions, PageReorderItem } from './types';

export type PdfInputData = ArrayBuffer | Uint8Array | ArrayBufferLike;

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
          result.add(i - 1); // convert to 0-based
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

  return await mergedDoc.save();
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

  return await newDoc.save();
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

  return await newDoc.save();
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

  return await pdfDoc.save();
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

    let x = width / 2 - textWidth / 2; // default center
    let y = margin; // default bottom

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

  return await pdfDoc.save();
}

/**
 * Gets page count and dimensions of a PDF.
 */
export async function getPdfInfo(pdfBuffer: PdfInputData): Promise<{ pageCount: number; title?: string }> {
  const doc = await PDFDocument.load(pdfBuffer as any);
  return {
    pageCount: doc.getPageCount(),
    title: doc.getTitle(),
  };
}
