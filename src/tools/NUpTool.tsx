import React, { useState } from 'react';
import { Dropzone, UploadedFileItem } from '../components/Dropzone';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { nUpLayout, getPdfInfo } from '../engine/pdfOps';
import { downloadFile } from '../utils/download';
import { Grid, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';

interface NUpToolProps {
  onBack: () => void;
}

export const NUpTool: React.FC<NUpToolProps> = ({ onBack }) => {
  const tool = TOOLS.find((t) => t.id === 'nup-layout')!;
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [pagesPerSheet, setPagesPerSheet] = useState<2 | 4>(2);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleFilesAdded = async (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    const file = newFiles[0];
    const buffer = await file.arrayBuffer();
    const info = await getPdfInfo(buffer);
    setFiles([{ id: '1', file, buffer, pageCount: info.pageCount }]);
    setIsSuccess(false);
  };

  const handleApply = async () => {
    if (files.length === 0) return;

    setIsProcessing(true);
    try {
      const result = await nUpLayout(files[0].buffer, pagesPerSheet);
      const name = `${files[0].file.name.replace(/\.pdf$/i, '')}_${pagesPerSheet}up.pdf`;
      downloadFile(result, name);
      setIsSuccess(true);
    } catch (err: any) {
      alert('Layout generation failed: ' + (err.message || 'Unknown error'));
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <ToolHeader
        tool={tool}
        onBack={onBack}
        onReset={() => {
          setFiles([]);
          setIsSuccess(false);
        }}
        hasFiles={files.length > 0}
      />

      {files.length === 0 ? (
        <div className="max-w-xl mx-auto mt-8">
          <Dropzone
            files={files}
            onFilesAdded={handleFilesAdded}
            onRemoveFile={() => {}}
            label="Upload PDF for Multi-Page Layout (N-Up)"
            sublabel="Impose 2 or 4 pages per sheet for booklets and printing."
          />
        </div>
      ) : (
        <div className="max-w-md mx-auto p-6 rounded-2xl bg-obsidian-900 border border-white/10 space-y-5">
          <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-400" />
            <span>Imposition Layout</span>
          </h3>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <button
              type="button"
              onClick={() => setPagesPerSheet(2)}
              className={`p-4 rounded-xl border text-center transition-all ${
                pagesPerSheet === 2
                  ? 'border-brand-400 bg-brand-400/10 text-white font-bold'
                  : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
              }`}
            >
              <div className="text-lg font-bold text-brand-400">2-Up</div>
              <div className="text-xs text-slate-300 mt-1">2 pages per sheet</div>
              <div className="text-[11px] text-slate-500 font-mono mt-0.5">Landscape sheet</div>
            </button>

            <button
              type="button"
              onClick={() => setPagesPerSheet(4)}
              className={`p-4 rounded-xl border text-center transition-all ${
                pagesPerSheet === 4
                  ? 'border-brand-400 bg-brand-400/10 text-white font-bold'
                  : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
              }`}
            >
              <div className="text-lg font-bold text-brand-400">4-Up</div>
              <div className="text-xs text-slate-300 mt-1">4 pages per sheet</div>
              <div className="text-[11px] text-slate-500 font-mono mt-0.5">2×2 Grid sheet</div>
            </button>
          </div>

          <div className="p-3.5 rounded-xl bg-obsidian-950 border border-white/5 text-xs text-slate-400 flex justify-between">
            <span>Resulting Sheets:</span>
            <span className="font-bold text-white">
              ~{Math.ceil((files[0].pageCount || 1) / pagesPerSheet)} sheets
            </span>
          </div>

          <button
            onClick={handleApply}
            disabled={isProcessing}
            className="w-full py-3.5 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-brand-500 to-emerald-600 text-obsidian-950 flex items-center justify-center gap-2 transition-all shadow-glow hover:scale-[1.02]"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Imposing Sheets...</span>
              </>
            ) : (
              <>
                <Grid className="w-4 h-4" />
                <span>Generate {pagesPerSheet}-Up PDF</span>
              </>
            )}
          </button>

          {isSuccess && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>N-Up PDF generated and downloaded!</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
