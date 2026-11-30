import React, { useState } from 'react';
import { Dropzone, UploadedFileItem } from '../components/Dropzone';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { extractTextFromPdf, searchTextInPdf, formatAsMarkdown } from '../engine/pdfText';
import { ExtractedPdfText } from '../engine/types';
import { downloadFile } from '../utils/download';
import {
  FileText,
  Search,
  Copy,
  Check,
  Download,
  Clock,
  BookOpen,
  Hash,
  Loader2,
  Sparkles,
} from 'lucide-react';

interface ExtractTextToolProps {
  onBack: () => void;
}

export const ExtractTextTool: React.FC<ExtractTextToolProps> = ({ onBack }) => {
  const tool = TOOLS.find((t) => t.id === 'extract-text')!;
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [extractedData, setExtractedData] = useState<ExtractedPdfText | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'pages' | 'continuous'>('pages');

  const handleFilesAdded = async (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    const file = newFiles[0];
    const buffer = await file.arrayBuffer();

    const item: UploadedFileItem = {
      id: Math.random().toString(36).substring(7),
      file,
      buffer,
    };
    setFiles([item]);
    setIsProcessing(true);

    try {
      const result = await extractTextFromPdf(buffer);
      setExtractedData(result);
    } catch (err: any) {
      alert('Failed to extract text: ' + (err.message || 'Unknown error'));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setFiles([]);
    setExtractedData(null);
    setSearchQuery('');
  };

  const handleCopy = () => {
    if (!extractedData) return;
    navigator.clipboard.writeText(extractedData.fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const searchMatches = extractedData ? searchTextInPdf(extractedData, searchQuery) : [];

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <ToolHeader
        tool={tool}
        onBack={onBack}
        onReset={handleReset}
        hasFiles={files.length > 0}
      />

      {files.length === 0 ? (
        <div className="max-w-xl mx-auto mt-8">
          <Dropzone
            files={files}
            onFilesAdded={handleFilesAdded}
            onRemoveFile={() => {}}
            label="Upload PDF to Extract Text & Analytics"
            sublabel="Works 100% in your browser. No files uploaded to servers."
          />
        </div>
      ) : isProcessing ? (
        <div className="flex flex-col items-center justify-center p-16 space-y-4">
          <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
          <p className="text-white font-medium">Extracting text & analyzing structure...</p>
        </div>
      ) : extractedData ? (
        <div className="space-y-6">
          {/* Top Analytics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-obsidian-900 border border-white/10">
              <div className="flex items-center gap-2 text-slate-400 text-xs font-mono uppercase">
                <BookOpen className="w-4 h-4 text-cyan-400" />
                <span>Pages</span>
              </div>
              <p className="text-2xl font-bold text-white mt-1">
                {extractedData.totalPages}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-obsidian-900 border border-white/10">
              <div className="flex items-center gap-2 text-slate-400 text-xs font-mono uppercase">
                <FileText className="w-4 h-4 text-brand-400" />
                <span>Words</span>
              </div>
              <p className="text-2xl font-bold text-white mt-1">
                {extractedData.totalWords.toLocaleString()}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-obsidian-900 border border-white/10">
              <div className="flex items-center gap-2 text-slate-400 text-xs font-mono uppercase">
                <Hash className="w-4 h-4 text-violet-400" />
                <span>Characters</span>
              </div>
              <p className="text-2xl font-bold text-white mt-1">
                {extractedData.totalCharacters.toLocaleString()}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-obsidian-900 border border-white/10">
              <div className="flex items-center gap-2 text-slate-400 text-xs font-mono uppercase">
                <Clock className="w-4 h-4 text-amber-400" />
                <span>Est. Read Time</span>
              </div>
              <p className="text-2xl font-bold text-white mt-1">
                ~{extractedData.readingTimeMinutes} min
              </p>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-obsidian-900/80 border border-white/10">
            {/* Search Input */}
            <div className="relative flex-1 min-w-[240px] max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search extracted text..."
                className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-obsidian-950 border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-500"
              />
              {searchQuery && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-cyan-400 font-mono">
                  {searchMatches.length} matches
                </span>
              )}
            </div>

            {/* Export Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-200 hover:text-white hover:bg-white/10 text-xs font-medium transition-all"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-brand-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Text'}</span>
              </button>

              <button
                onClick={() => downloadFile(extractedData.fullText, `${files[0].file.name.replace(/\.pdf$/i, '')}_text.txt`, 'text/plain')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-200 hover:text-white hover:bg-white/10 text-xs font-medium transition-all"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export TXT</span>
              </button>

              <button
                onClick={() =>
                  downloadFile(
                    formatAsMarkdown(extractedData, files[0].file.name),
                    `${files[0].file.name.replace(/\.pdf$/i, '')}_notes.md`,
                    'text/markdown'
                  )
                }
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/25 text-xs font-medium transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Export Markdown</span>
              </button>

              <button
                onClick={() =>
                  downloadFile(
                    JSON.stringify(extractedData, null, 2),
                    `${files[0].file.name.replace(/\.pdf$/i, '')}_data.json`,
                    'application/json'
                  )
                }
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-200 hover:text-white hover:bg-white/10 text-xs font-medium transition-all"
              >
                <span>JSON</span>
              </button>
            </div>
          </div>

          {/* Search Hits Warning / Details */}
          {searchQuery && searchMatches.length > 0 && (
            <div className="p-4 rounded-xl bg-cyan-950/20 border border-cyan-500/20 space-y-2">
              <p className="text-xs font-semibold text-cyan-400">
                Found {searchMatches.length} occurrences for "{searchQuery}":
              </p>
              <div className="max-h-36 overflow-y-auto space-y-1 pr-2">
                {searchMatches.map((match, i) => (
                  <p key={i} className="text-xs text-slate-300 font-mono">
                    <span className="text-cyan-400 font-bold">Page {match.pageNumber}:</span>{' '}
                    ...{match.line}...
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Page Display */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-white/10 pb-2">
              <button
                onClick={() => setActiveTab('pages')}
                className={`text-xs font-medium pb-2 border-b-2 -mb-[9px] transition-colors ${
                  activeTab === 'pages'
                    ? 'border-cyan-400 text-cyan-400'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                Page-by-Page View
              </button>
              <button
                onClick={() => setActiveTab('continuous')}
                className={`text-xs font-medium pb-2 border-b-2 -mb-[9px] transition-colors ${
                  activeTab === 'continuous'
                    ? 'border-cyan-400 text-cyan-400'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                Continuous Document View
              </button>
            </div>

            {activeTab === 'pages' ? (
              <div className="space-y-3">
                {extractedData.pages.map((page) => (
                  <div
                    key={page.pageNumber}
                    className="p-5 rounded-xl bg-obsidian-900 border border-white/10 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-400 font-mono pb-2 border-b border-white/5">
                      <span className="text-cyan-400 font-bold">Page {page.pageNumber}</span>
                      <span>
                        {page.wordCount} words • {page.characterCount} chars
                      </span>
                    </div>
                    <p className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed font-sans select-text">
                      {page.text.length > 0 ? (
                        page.text
                      ) : (
                        <span className="text-slate-500 italic">No text found on this page.</span>
                      )}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 rounded-xl bg-obsidian-900 border border-white/10 font-mono text-xs text-slate-200 whitespace-pre-wrap leading-relaxed max-h-[600px] overflow-y-auto">
                {extractedData.fullText}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
};
