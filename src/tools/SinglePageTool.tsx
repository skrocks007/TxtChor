import React, { useState } from 'react';
import { Dropzone, UploadedFileItem } from '../components/Dropzone';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { pdfToSinglePage } from '../engine/pdfOps';
import { downloadFile } from '../utils/download';
import { ScrollText, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';

interface SinglePageToolProps {
  onBack: () => void;
}

export const SinglePageTool: React.FC<SinglePageToolProps> = ({ onBack }) => {
  const tool = TOOLS.find((t) => t.id === 'single-page')!;
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleFilesAdded = async (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    const file = newFiles[0];
    const buffer = await file.arrayBuffer();
    setFiles([{ id: '1', file, buffer }]);
    setIsSuccess(false);
  };

  const handleExecute = async () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    try {
      const resultBytes = await pdfToSinglePage(files[0].buffer);
      const filename = `${files[0].file.name.replace(/\.pdf$/i, '')}_single_page.pdf`;
      downloadFile(resultBytes, filename);
      setIsSuccess(true);
    } catch (err: any) {
      alert('Single page compilation failed: ' + (err.message || 'Unknown error'));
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
            label="Upload Multi-Page PDF"
            sublabel="Merges all pages vertically into one long continuous roll document."
          />
        </div>
      ) : (
        <div className="max-w-xl mx-auto space-y-6">
          <div className="p-6 rounded-2xl bg-obsidian-900 border border-white/10 space-y-5">
            <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
              <ScrollText className="w-4 h-4 text-brand-400" />
              <span>Continuous Canvas Configuration</span>
            </h3>

            <p className="text-xs text-slate-400 leading-relaxed">
              Every page in <span className="text-white font-medium">{files[0].file.name}</span> will be vertically stacked onto a single canvas. Perfect for web reading, infographics, or print rolls.
            </p>

            <button
              onClick={handleExecute}
              disabled={isProcessing}
              className="w-full py-3 px-4 rounded-xl font-medium text-sm text-white bg-gradient-to-r from-brand-500 to-teal-600 hover:from-brand-400 hover:to-teal-500 shadow-lg shadow-brand-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Stitching Pages Vertically...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Generate Single Continuous PDF</span>
                </>
              )}
            </button>

            {isSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3 text-emerald-400 text-xs">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Single continuous page PDF generated & downloaded successfully!</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
