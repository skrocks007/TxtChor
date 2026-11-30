import React, { useState } from 'react';
import { Dropzone, UploadedFileItem } from '../components/Dropzone';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { removeBlankPages } from '../engine/pdfOps';
import { downloadFile } from '../utils/download';
import { FileMinus, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';

interface RemoveBlanksToolProps {
  onBack: () => void;
}

export const RemoveBlanksTool: React.FC<RemoveBlanksToolProps> = ({ onBack }) => {
  const tool = TOOLS.find((t) => t.id === 'remove-blanks')!;
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [threshold, setThreshold] = useState(5);
  const [removedCount, setRemovedCount] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleFilesAdded = async (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    const file = newFiles[0];
    const buffer = await file.arrayBuffer();
    setFiles([{ id: '1', file, buffer }]);
    setRemovedCount(null);
    setIsSuccess(false);
  };

  const handleExecute = async () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    try {
      const result = await removeBlankPages(files[0].buffer, threshold);
      setRemovedCount(result.removedCount);
      const filename = `${files[0].file.name.replace(/\.pdf$/i, '')}_cleaned.pdf`;
      downloadFile(result.pdfBytes, filename);
      setIsSuccess(true);
    } catch (err: any) {
      alert('Blank removal failed: ' + (err.message || 'Unknown error'));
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
          setRemovedCount(null);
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
            label="Upload PDF to Remove Blanks"
            sublabel="Detects and eliminates accidental blank scanner pages from your documents."
          />
        </div>
      ) : (
        <div className="max-w-xl mx-auto space-y-6">
          <div className="p-6 rounded-2xl bg-obsidian-900 border border-white/10 space-y-5">
            <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
              <FileMinus className="w-4 h-4 text-brand-400" />
              <span>Blank Page Detection Threshold</span>
            </h3>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-medium">Character Sensitivity Limit</span>
                <span className="text-brand-400 font-mono font-medium">{threshold} chars or fewer</span>
              </div>
              <input
                type="range"
                min="0"
                max="30"
                value={threshold}
                onChange={(e) => setThreshold(parseInt(e.target.value, 10))}
                className="w-full accent-brand-500 cursor-pointer"
              />
              <p className="text-[11px] text-slate-500">
                Pages containing fewer characters than this threshold will be flagged as blank and omitted.
              </p>
            </div>

            <div className="pt-2">
              <button
                onClick={handleExecute}
                disabled={isProcessing}
                className="w-full py-3 px-4 rounded-xl font-medium text-sm text-white bg-gradient-to-r from-brand-500 to-emerald-600 hover:from-brand-400 hover:to-emerald-500 shadow-lg shadow-brand-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Analyzing Document Pages...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Remove Blanks & Download PDF</span>
                  </>
                )}
              </button>
            </div>

            {isSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3 text-emerald-400 text-xs">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>
                  {removedCount !== null && removedCount > 0
                    ? `Removed ${removedCount} blank page(s) successfully!`
                    : 'No blank pages detected. Document is already compact.'}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
