import React, { useState } from 'react';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { extractTextFromPdf } from '../engine/pdfText';
import { compareTexts } from '../engine/textDiff';
import { DiffResult } from '../engine/types';
import { GitCompare, Upload, Plus, Minus, Equal, ArrowRight } from 'lucide-react';

interface DiffToolProps {
  onBack: () => void;
}

export const DiffTool: React.FC<DiffToolProps> = ({ onBack }) => {
  const tool = TOOLS.find((t) => t.id === 'compare-diff')!;
  const [textA, setTextA] = useState('');
  const [textB, setTextB] = useState('');
  const [diffMode, setDiffMode] = useState<'lines' | 'words'>('lines');
  const [diffResults, setDiffResults] = useState<DiffResult[] | null>(null);

  const handlePdfUpload = async (file: File, target: 'A' | 'B') => {
    try {
      const buffer = await file.arrayBuffer();
      const extracted = await extractTextFromPdf(buffer);
      if (target === 'A') {
        setTextA(extracted.fullText);
      } else {
        setTextB(extracted.fullText);
      }
    } catch (e: any) {
      alert('Failed to parse PDF text: ' + (e.message || 'Unknown error'));
    }
  };

  const handleCompare = () => {
    if (!textA.trim() && !textB.trim()) {
      alert('Please enter or upload text for both sides.');
      return;
    }
    const results = compareTexts(textA, textB, diffMode);
    setDiffResults(results);
  };

  const handleReset = () => {
    setTextA('');
    setTextB('');
    setDiffResults(null);
  };

  const addedCount = diffResults ? diffResults.filter((r) => r.added).length : 0;
  const removedCount = diffResults ? diffResults.filter((r) => r.removed).length : 0;
  const unchangedCount = diffResults ? diffResults.filter((r) => !r.added && !r.removed).length : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <ToolHeader
        tool={tool}
        onBack={onBack}
        onReset={handleReset}
        hasFiles={Boolean(textA || textB || diffResults)}
      />

      {/* Input Panes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Document A (Original) */}
        <div className="p-5 rounded-2xl bg-obsidian-900 border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">
              Document A (Original)
            </span>
            <label className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-cyan-400 text-xs font-medium cursor-pointer transition-colors">
              <Upload className="w-3 h-3" />
              <span>Import PDF</span>
              <input
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0]) handlePdfUpload(e.target.files[0], 'A');
                }}
              />
            </label>
          </div>

          <textarea
            value={textA}
            onChange={(e) => setTextA(e.target.value)}
            placeholder="Paste text or import a PDF here..."
            className="w-full h-56 p-3 rounded-xl bg-obsidian-950 border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-cyan-500 resize-none leading-relaxed"
          />
        </div>

        {/* Document B (Modified) */}
        <div className="p-5 rounded-2xl bg-obsidian-900 border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">
              Document B (Modified)
            </span>
            <label className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-cyan-400 text-xs font-medium cursor-pointer transition-colors">
              <Upload className="w-3 h-3" />
              <span>Import PDF</span>
              <input
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0]) handlePdfUpload(e.target.files[0], 'B');
                }}
              />
            </label>
          </div>

          <textarea
            value={textB}
            onChange={(e) => setTextB(e.target.value)}
            placeholder="Paste comparison text or import a PDF here..."
            className="w-full h-56 p-3 rounded-xl bg-obsidian-950 border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-cyan-500 resize-none leading-relaxed"
          />
        </div>
      </div>

      {/* Compare Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mt-5 p-4 rounded-xl bg-obsidian-900/90 border border-white/10">
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400 font-medium">Granularity:</span>
          <div className="flex rounded-lg bg-obsidian-950 p-1 border border-white/10 text-xs">
            <button
              onClick={() => setDiffMode('lines')}
              className={`px-3 py-1 rounded-md font-medium transition-all ${
                diffMode === 'lines' ? 'bg-cyan-500/20 text-cyan-400 font-bold' : 'text-slate-400'
              }`}
            >
              Line Diff
            </button>
            <button
              onClick={() => setDiffMode('words')}
              className={`px-3 py-1 rounded-md font-medium transition-all ${
                diffMode === 'words' ? 'bg-cyan-500/20 text-cyan-400 font-bold' : 'text-slate-400'
              }`}
            >
              Word Diff
            </button>
          </div>
        </div>

        <button
          onClick={handleCompare}
          disabled={!textA.trim() && !textB.trim()}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-obsidian-950 font-bold text-xs shadow-glow-cyan hover:scale-[1.02] transition-all disabled:opacity-50"
        >
          <GitCompare className="w-4 h-4" />
          <span>Compare Differences</span>
        </button>
      </div>

      {/* Diff Output Viewer */}
      {diffResults && (
        <div className="mt-6 space-y-4">
          {/* Metrics Header */}
          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <Plus className="w-3.5 h-3.5" />
              <span>{addedCount} Additions</span>
            </span>
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400">
              <Minus className="w-3.5 h-3.5" />
              <span>{removedCount} Deletions</span>
            </span>
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-400">
              <Equal className="w-3.5 h-3.5" />
              <span>{unchangedCount} Unchanged blocks</span>
            </span>
          </div>

          <div className="p-5 rounded-2xl bg-obsidian-950 border border-white/10 font-mono text-xs leading-relaxed max-h-[500px] overflow-y-auto space-y-0.5">
            {diffResults.map((part, index) => {
              if (part.added) {
                return (
                  <div
                    key={index}
                    className="p-1 px-2 rounded bg-emerald-500/15 text-emerald-300 border-l-2 border-emerald-500 whitespace-pre-wrap select-text"
                  >
                    + {part.value}
                  </div>
                );
              }
              if (part.removed) {
                return (
                  <div
                    key={index}
                    className="p-1 px-2 rounded bg-rose-500/15 text-rose-300 border-l-2 border-rose-500 whitespace-pre-wrap select-text line-through"
                  >
                    - {part.value}
                  </div>
                );
              }
              return (
                <div
                  key={index}
                  className="p-1 px-2 text-slate-400 whitespace-pre-wrap select-text"
                >
                  {part.value}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
