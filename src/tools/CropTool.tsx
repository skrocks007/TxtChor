import React, { useState } from 'react';
import { Dropzone, UploadedFileItem } from '../components/Dropzone';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { cropPdfPages, getPdfInfo } from '../engine/pdfOps';
import { downloadFile } from '../utils/download';
import { Crop, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';

interface CropToolProps {
  onBack: () => void;
}

export const CropTool: React.FC<CropToolProps> = ({ onBack }) => {
  const tool = TOOLS.find((t) => t.id === 'crop-pdf')!;
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [allMargins, setAllMargins] = useState(36); // ~0.5 inch default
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

  const handleCrop = async () => {
    if (files.length === 0) return;

    setIsProcessing(true);
    try {
      const cropped = await cropPdfPages(files[0].buffer, {
        top: allMargins,
        bottom: allMargins,
        left: allMargins,
        right: allMargins,
      });

      const name = `${files[0].file.name.replace(/\.pdf$/i, '')}_cropped.pdf`;
      downloadFile(cropped, name);
      setIsSuccess(true);
    } catch (err: any) {
      alert('Crop failed: ' + (err.message || 'Unknown error'));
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
            label="Upload PDF to Crop Margins"
            sublabel="Trim excessive white margins and headers/footers."
          />
        </div>
      ) : (
        <div className="max-w-md mx-auto p-6 rounded-2xl bg-obsidian-900 border border-white/10 space-y-5">
          <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-400" />
            <span>Margin Crop Settings</span>
          </h3>

          <div className="space-y-1">
            <div className="flex justify-between text-xs text-slate-300">
              <span>Trim Margin from All Edges</span>
              <span className="font-mono text-brand-400">{allMargins} pt ({Math.round(allMargins / 72 * 25.4)} mm)</span>
            </div>
            <input
              type="range"
              min="10"
              max="100"
              value={allMargins}
              onChange={(e) => setAllMargins(parseInt(e.target.value, 10))}
              className="w-full accent-brand-400 cursor-pointer"
            />
          </div>

          <button
            onClick={handleCrop}
            disabled={isProcessing}
            className="w-full py-3.5 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-brand-500 to-emerald-600 text-obsidian-950 flex items-center justify-center gap-2 transition-all shadow-glow hover:scale-[1.02]"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Cropping Margins...</span>
              </>
            ) : (
              <>
                <Crop className="w-4 h-4" />
                <span>Crop Margins & Download</span>
              </>
            )}
          </button>

          {isSuccess && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>Cropped PDF downloaded successfully!</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
