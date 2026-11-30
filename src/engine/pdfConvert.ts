import { PDFDocument } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import JSZip from 'jszip';

/**
 * Converts multiple image files (JPEG, PNG) into a single PDF document.
 */
export async function imagesToPdf(
  images: { name: string; buffer: ArrayBuffer; type: string }[]
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();

  for (const img of images) {
    let embeddedImg;
    const isPng = img.type.includes('png') || img.name.toLowerCase().endsWith('.png');

    if (isPng) {
      embeddedImg = await pdfDoc.embedPng(img.buffer);
    } else {
      embeddedImg = await pdfDoc.embedJpg(img.buffer);
    }

    const { width, height } = embeddedImg.scale(1);
    const page = pdfDoc.addPage([width, height]);
    page.drawImage(embeddedImg, {
      x: 0,
      y: 0,
      width,
      height,
    });
  }

  return await pdfDoc.save();
}

/**
 * Renders a specific PDF page to an HTML canvas element.
 */
export async function renderPdfPageToCanvas(
  pdfBuffer: ArrayBuffer,
  pageNumber: number,
  canvas: HTMLCanvasElement,
  scale = 1.0
): Promise<void> {
  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(pdfBuffer),
    useSystemFonts: true,
  });

  const pdf = await loadingTask.promise;
  const page = await pdf.getPage(pageNumber);
  const viewport = page.getViewport({ scale });

  canvas.width = viewport.width;
  canvas.height = viewport.height;

  const context = canvas.getContext('2d');
  if (!context) throw new Error('Could not get 2D canvas context');

  await page.render({
    canvasContext: context,
    viewport,
  }).promise;
}

/**
 * Generates thumbnail data URLs for every page in a PDF for visual reorganization.
 */
export async function generatePageThumbnails(
  pdfBuffer: ArrayBuffer,
  maxPages = 50,
  scale = 0.4
): Promise<string[]> {
  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(pdfBuffer),
    useSystemFonts: true,
  });

  const pdf = await loadingTask.promise;
  const count = Math.min(pdf.numPages, maxPages);
  const thumbnails: string[] = [];

  for (let i = 1; i <= count; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      await page.render({ canvasContext: ctx, viewport }).promise;
      thumbnails.push(canvas.toDataURL('image/jpeg', 0.85));
    }
  }

  return thumbnails;
}

/**
 * Converts all pages of a PDF to high-resolution PNGs and zips them.
 */
export async function exportPdfAsImagesZip(
  pdfBuffer: ArrayBuffer,
  baseFilename = 'page',
  scale = 2.0
): Promise<Blob> {
  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(pdfBuffer),
    useSystemFonts: true,
  });

  const pdf = await loadingTask.promise;
  const zip = new JSZip();

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      await page.render({ canvasContext: ctx, viewport }).promise;
      const dataUrl = canvas.toDataURL('image/png');
      const base64Data = dataUrl.split(',')[1];
      const pageIndexStr = String(i).padStart(3, '0');
      zip.file(`${baseFilename}_${pageIndexStr}.png`, base64Data, { base64: true });
    }
  }

  return await zip.generateAsync({ type: 'blob' });
}
