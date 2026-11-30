import React, { useState } from 'react';
import { Dropzone, UploadedFileItem } from '../components/Dropzone';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { getPdfInfo } from '../engine/pdfOps';
import { exportPdfAsImagesZip } from '../engine/pdfConvert';
import { downloadFile } from '../utils/download';
import { FileDown, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';

interface PdfToImagesToolProps {
  onBack: () => void;
}

export const PdfToImagesTool: React.FC<PdfToImagesToolProps> = ({ onBack }) => {
  const tool = TOOLS.find((t) => t.id === 'pdf-to-images')!;
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [scale, setScale] = useState<number>(2.0); // 2x for crisp render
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

  const handleExport = async () => {
    if (files.length === 0) return;

    setIsProcessing(true);
    try {
      const zipBlob = await exportPdfAsImagesZip(
        files[0].buffer,
        files[0].file.name.replace(/\.pdf$/i, ''),
        scale
      );

      const name = `${files[0].file.name.replace(/\.pdf$/i, '')}_images.zip`;
      downloadFile(zipBlob, name, 'application/zip');
      setIsSuccess(true);
    } catch (err: any) {
      alert('Image export failed: ' + (err.message || 'Unknown error'));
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
            label="Upload PDF to Export Images"
            sublabel="High-resolution page rendering packaged into a ZIP archive."
          />
        </div>
      ) : (
        <div className="max-w-md mx-auto p-6 rounded-2xl bg-obsidian-900 border border-white/10 space-y-5">
          <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <span>Export Configuration</span>
          </h3>

          <div className="p-3 rounded-xl bg-obsidian-950 border border-white/5 space-y-1 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Source File:</span>
              <span className="font-semibold text-white truncate max-w-[180px]">{files[0].file.name}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Total Pages to Render:</span>
              <span className="font-semibold text-violet-400">{files[0].pageCount || 1} pages</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Resolution Quality</label>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setScale(1.5)}
                className={`py-2 rounded-xl text-center border font-medium transition-all ${
                  scale === 1.5
                    ? 'border-violet-400 bg-violet-400/10 text-violet-300 font-bold'
                    : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                }`}
              >
                Standard (1.5x)
              </button>
              <button
                type="button"
                onClick={() => setScale(2.5)}
                className={`py-2 rounded-xl text-center border font-medium transition-all ${
                  scale === 2.5
                    ? 'border-violet-400 bg-violet-400/10 text-violet-300 font-bold'
                    : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                }`}
              >
                Ultra HD (2.5x)
              </button>
            </div>
          </div>

          <button
            onClick={handleExport}
            disabled={isProcessing}
            className="w-full py-3.5 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-violet-500 to-pink-600 text-white flex items-center justify-center gap-2 transition-all shadow-lg hover:scale-[1.02]"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Rendering High-Res Pages...</span>
              </>
            ) : (
              <>
                <FileDown className="w-4 h-4" />
                <span>Render & Download ZIP</span>
              </>
            )}
          </button>

          {isSuccess && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>ZIP archive downloaded successfully!</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
