import React, { useState } from 'react';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { textToPdf } from '../engine/pdfOps';
import { downloadFile } from '../utils/download';
import { FileCode, Loader2, Sparkles, CheckCircle2, Download } from 'lucide-react';

interface TextToPdfToolProps {
  onBack: () => void;
}

export const TextToPdfTool: React.FC<TextToPdfToolProps> = ({ onBack }) => {
  const tool = TOOLS.find((t) => t.id === 'text-to-pdf')!;
  const [docTitle, setDocTitle] = useState('Document Notes');
  const [text, setText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleGenerate = async () => {
    if (!text.trim()) {
      alert('Please enter some text to generate a PDF.');
      return;
    }

    setIsProcessing(true);
    try {
      const pdfBytes = await textToPdf(text, docTitle.trim() || 'Document');
      const filename = `${docTitle.trim().replace(/\s+/g, '_') || 'document'}.pdf`;
      downloadFile(pdfBytes, filename);
      setIsSuccess(true);
    } catch (err: any) {
      alert('Generation failed: ' + (err.message || 'Unknown error'));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setText('');
    setDocTitle('Document Notes');
    setIsSuccess(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <ToolHeader
        tool={tool}
        onBack={onBack}
        onReset={handleReset}
        hasFiles={Boolean(text.trim())}
      />

      <div className="space-y-5">
        <div className="p-6 rounded-2xl bg-obsidian-900 border border-white/10 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex-1 w-full sm:max-w-xs space-y-1">
              <label className="text-xs font-medium text-slate-300">Document Title</label>
              <input
                type="text"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                placeholder="Document Title..."
                className="w-full px-3 py-2 rounded-xl bg-obsidian-950 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-cyan-500"
              />
            </div>

            <button
              onClick={handleGenerate}
              disabled={isProcessing || !text.trim()}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-cyan-500 to-teal-600 text-obsidian-950 flex items-center justify-center gap-2 transition-all shadow-glow-cyan hover:scale-[1.02] disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating PDF...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Generate & Download PDF</span>
                </>
              )}
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs text-slate-400">
              <label>Content / Notes</label>
              <span className="font-mono">{text.split(/\s+/).filter(Boolean).length} words</span>
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type or paste your text or notes here. Text will automatically wrap and flow across pages with margins..."
              className="w-full h-80 p-4 rounded-xl bg-obsidian-950 border border-white/10 text-white font-sans text-sm focus:outline-none focus:border-cyan-500 resize-none leading-relaxed"
            />
          </div>

          {isSuccess && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>PDF document successfully generated and downloaded!</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
