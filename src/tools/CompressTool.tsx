import React, { useState } from 'react';
import { Dropzone, UploadedFileItem } from '../components/Dropzone';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { compressPdf } from '../engine/pdfOps';
import { downloadFile } from '../utils/download';
import { Minimize2, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';

interface CompressToolProps {
  onBack: () => void;
}

export const CompressTool: React.FC<CompressToolProps> = ({ onBack }) => {
  const tool = TOOLS.find((t) => t.id === 'compress')!;
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [stats, setStats] = useState<{ originalSize: number; newSize: number } | null>(null);

  const handleFilesAdded = async (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    const file = newFiles[0];
    const buffer = await file.arrayBuffer();
    setFiles([{ id: '1', file, buffer }]);
    setIsSuccess(false);
    setStats(null);
  };

  const handleCompress = async () => {
    if (files.length === 0) return;

    setIsProcessing(true);
    try {
      const originalSize = files[0].file.size;
      const compressed = await compressPdf(files[0].buffer);
      const newSize = compressed.length;

      setStats({ originalSize, newSize });
      const name = `${files[0].file.name.replace(/\.pdf$/i, '')}_compressed.pdf`;
      downloadFile(compressed, name);
      setIsSuccess(true);
    } catch (err: any) {
      alert('Compression failed: ' + (err.message || 'Unknown error'));
    } finally {
      setIsProcessing(false);
    }
  };

  const formatSize = (bytes: number): string => {
    return (bytes / 1024).toFixed(1) + ' KB';
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <ToolHeader
        tool={tool}
        onBack={onBack}
        onReset={() => {
          setFiles([]);
          setStats(null);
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
            label="Upload PDF to Compress & Optimize"
            sublabel="Re-encodes object streams and strips unreferenced metadata."
          />
        </div>
      ) : (
        <div className="max-w-md mx-auto p-6 rounded-2xl bg-obsidian-900 border border-white/10 space-y-5 text-center">
          <div className="w-12 h-12 rounded-2xl bg-violet-500/10 border border-violet-500/20 text-violet-400 flex items-center justify-center mx-auto">
            <Minimize2 className="w-6 h-6" />
          </div>

          <div>
            <h4 className="text-base font-bold text-white">Stream Optimization</h4>
            <p className="text-xs text-slate-400 mt-1">
              File: <span className="font-mono text-white">{files[0].file.name}</span> ({formatSize(files[0].file.size)})
            </p>
          </div>

          {stats && (
            <div className="p-3.5 rounded-xl bg-obsidian-950 border border-white/5 text-xs font-mono space-y-1">
              <div className="flex justify-between text-slate-400">
                <span>Before:</span>
                <span className="text-white">{formatSize(stats.originalSize)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>After:</span>
                <span className="text-brand-400 font-bold">{formatSize(stats.newSize)}</span>
              </div>
            </div>
          )}

          <button
            onClick={handleCompress}
            disabled={isProcessing}
            className="w-full py-3.5 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-violet-500 to-cyan-600 text-white flex items-center justify-center gap-2 transition-all shadow-lg hover:scale-[1.02]"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Compressing Document...</span>
              </>
            ) : (
              <>
                <Minimize2 className="w-4 h-4" />
                <span>Compress & Download</span>
              </>
            )}
          </button>

          {isSuccess && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs text-left">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>Optimized PDF downloaded successfully!</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
