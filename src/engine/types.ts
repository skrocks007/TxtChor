export interface PageTextData {
  pageNumber: number;
  text: string;
  wordCount: number;
  characterCount: number;
}

export interface ExtractedPdfText {
  totalPages: number;
  totalWords: number;
  totalCharacters: number;
  readingTimeMinutes: number;
  pages: PageTextData[];
  fullText: string;
}

export interface SearchMatch {
  pageNumber: number;
  line: string;
  index: number;
}

export interface WatermarkOptions {
  text: string;
  fontSize?: number;
  opacity?: number; // 0 to 1
  rotationDegrees?: number; // e.g. 45
  color?: { r: number; g: number; b: number };
}

export interface PageNumberOptions {
  position: 'bottom-center' | 'bottom-right' | 'bottom-left' | 'top-center' | 'top-right' | 'top-left';
  format: 'Page X of Y' | 'X / Y' | 'X';
  fontSize?: number;
  startPage?: number;
}

export interface PageReorderItem {
  originalPageIndex: number; // 0-based
  rotation: number; // 0, 90, 180, 270
}

export interface DiffResult {
  added: boolean;
  removed: boolean;
  value: string;
}
