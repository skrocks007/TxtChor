import {
  FileText,
  GitMerge,
  Scissors,
  Layers,
  Shield,
  FileCheck,
  Stamp,
  Hash,
  Image,
  FileDown,
  GitCompare,
  FileSpreadsheet,
} from 'lucide-react';

export type ToolCategory =
  | 'text'
  | 'organize'
  | 'security'
  | 'marking'
  | 'convert';

export interface ToolDef {
  id: string;
  title: string;
  tagline: string;
  description: string;
  category: ToolCategory;
  categoryLabel: string;
  badge?: string;
  icon: any;
  accentColor: string; // Tailwind color token
  gradientFrom: string;
  gradientTo: string;
  featured?: boolean;
}

export const CATEGORIES: { id: ToolCategory; label: string; icon: any; color: string }[] = [
  { id: 'text', label: 'Text & Analytics', icon: FileText, color: 'text-cyan-400' },
  { id: 'organize', label: 'Assemble & Organize', icon: Layers, color: 'text-brand-400' },
  { id: 'security', label: 'Security & Protect', icon: Shield, color: 'text-rose-400' },
  { id: 'marking', label: 'Mark & Number', icon: Stamp, color: 'text-amber-400' },
  { id: 'convert', label: 'Convert & Diff', icon: Image, color: 'text-violet-400' },
];

export const TOOLS: ToolDef[] = [
  {
    id: 'extract-text',
    title: 'Text Extractor & Analytics',
    tagline: 'Deep text mining & readability stats',
    description: 'Extract raw text, word & character counts, search occurrences, and export page-by-page markdown or JSON.',
    category: 'text',
    categoryLabel: 'Text & Analytics',
    badge: 'Popular',
    icon: FileText,
    accentColor: 'text-cyan-400',
    gradientFrom: 'from-cyan-500/20',
    gradientTo: 'to-blue-600/10',
    featured: true,
  },
  {
    id: 'merge',
    title: 'Merge PDFs',
    tagline: 'Combine multiple documents in seconds',
    description: 'Reorder, combine, and merge multiple PDF files into one clean document with zero quality loss.',
    category: 'organize',
    categoryLabel: 'Assemble & Organize',
    badge: 'Essential',
    icon: GitMerge,
    accentColor: 'text-brand-400',
    gradientFrom: 'from-brand-500/20',
    gradientTo: 'to-emerald-600/10',
    featured: true,
  },
  {
    id: 'split',
    title: 'Split & Page Manager',
    tagline: 'Extract pages & custom ranges',
    description: 'Split into single pages, isolate specific ranges (e.g. 1-3, 5), or visually reorder and rotate pages.',
    category: 'organize',
    categoryLabel: 'Assemble & Organize',
    badge: 'Featured',
    icon: Scissors,
    accentColor: 'text-brand-400',
    gradientFrom: 'from-emerald-500/20',
    gradientTo: 'to-teal-600/10',
    featured: true,
  },
  {
    id: 'watermark',
    title: 'Add Watermark',
    tagline: 'Stamp text or branding stamps',
    description: 'Overlay custom diagonal or centered text watermarks with control over opacity, angle, and size.',
    category: 'marking',
    categoryLabel: 'Mark & Number',
    icon: Stamp,
    accentColor: 'text-amber-400',
    gradientFrom: 'from-amber-500/20',
    gradientTo: 'to-yellow-600/10',
  },
  {
    id: 'page-numbers',
    title: 'Add Page Numbers',
    tagline: 'Custom pagination headers & footers',
    description: 'Insert formatted page numbers (e.g. "Page 1 of 12" or "1 / 12") across headers or footers.',
    category: 'marking',
    categoryLabel: 'Mark & Number',
    icon: Hash,
    accentColor: 'text-amber-400',
    gradientFrom: 'from-amber-500/20',
    gradientTo: 'to-orange-600/10',
  },
  {
    id: 'images-to-pdf',
    title: 'Images to PDF',
    tagline: 'Convert JPG & PNG into PDF',
    description: 'Batch convert image scans, photos, and screenshots into a single multi-page PDF document.',
    category: 'convert',
    categoryLabel: 'Convert & Diff',
    icon: Image,
    accentColor: 'text-violet-400',
    gradientFrom: 'from-violet-500/20',
    gradientTo: 'to-purple-600/10',
  },
  {
    id: 'pdf-to-images',
    title: 'PDF to Images',
    tagline: 'High-res image export (ZIP)',
    description: 'Render every page of your PDF into crisp, high-resolution PNG images bundled in a ZIP.',
    category: 'convert',
    categoryLabel: 'Convert & Diff',
    icon: FileDown,
    accentColor: 'text-violet-400',
    gradientFrom: 'from-purple-500/20',
    gradientTo: 'to-pink-600/10',
  },
  {
    id: 'compare-diff',
    title: 'Document & Text Diff',
    tagline: 'Side-by-side line comparison',
    description: 'Compare two PDFs or text passages side-by-side with color-coded additions, deletions, and stats.',
    category: 'convert',
    categoryLabel: 'Convert & Diff',
    badge: 'New',
    icon: GitCompare,
    accentColor: 'text-cyan-400',
    gradientFrom: 'from-cyan-500/20',
    gradientTo: 'to-indigo-600/10',
  },
];
