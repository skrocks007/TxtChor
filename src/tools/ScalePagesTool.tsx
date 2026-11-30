import React, { useState } from 'react';
import { Dropzone, UploadedFileItem } from '../components/Dropzone';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { scalePdfPages, getPdfInfo } from '../engine/pdfOps';
import { downloadFile } from '../utils/download';
import { Maximize2, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';

interface ScalePagesToolProps {
  onBack: () => void;
}

export const ScalePagesTool: React.FC<ScalePagesToolProps> = ({ onBack }) => {
  const tool = TOOLS.find((t) => t.id === 'scale-pages')!;
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [targetSize, setTargetSize] = useState<'A4' | 'Letter' | 'Legal' | 'A3'>('A4');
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

  const handleScale = async () => {
    if (files.length === 0) return;

    setIsProcessing(true);
    try {
      const scaled = await scalePdfPages(files[0].buffer, targetSize);
      const name = `${files[0].file.name.replace(/\.pdf$/i, '')}_${targetSize}.pdf`;
      downloadFile(scaled, name);
      setIsSuccess(true);
    } catch (err: any) {
      alert('Scaling failed: ' + (err.message || 'Unknown error'));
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
            label="Upload PDF to Scale & Resize Pages"
            sublabel="Standardize page dimensions to standard paper sizes."
          />
        </div>
      ) : (
        <div className="max-w-md mx-auto p-6 rounded-2xl bg-obsidian-900 border border-white/10 space-y-5">
          <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-400" />
            <span>Target Paper Dimension</span>
          </h3>

          <div className="grid grid-cols-2 gap-3 text-xs">
            {[
              { id: 'A4', label: 'A4 Standard', dims: '210 × 297 mm' },
              { id: 'Letter', label: 'US Letter', dims: '8.5 × 11 in' },
              { id: 'Legal', label: 'US Legal', dims: '8.5 × 14 in' },
              { id: 'A3', label: 'A3 Poster', dims: '297 × 420 mm' },
            ].map((size) => (
              <button
                key={size.id}
                type="button"
                onClick={() => setTargetSize(size.id as any)}
                className={`p-3 rounded-xl border text-left transition-all ${
                  targetSize === size.id
                    ? 'border-brand-400 bg-brand-400/10 text-white font-bold'
                    : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                }`}
              >
                <div className="text-sm font-bold text-brand-400">{size.label}</div>
                <div className="text-[11px] text-slate-400 font-mono mt-0.5">{size.dims}</div>
              </button>
            ))}
          </div>

          <button
            onClick={handleScale}
            disabled={isProcessing}
            className="w-full py-3.5 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-brand-500 to-emerald-600 text-obsidian-950 flex items-center justify-center gap-2 transition-all shadow-glow hover:scale-[1.02]"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Resizing Pages...</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-4 h-4" />
                <span>Scale to {targetSize} & Download</span>
              </>
            )}
          </button>

          {isSuccess && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>Scaled PDF downloaded successfully!</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
