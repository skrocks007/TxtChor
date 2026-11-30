import React, { useState } from 'react';
import { Dropzone, UploadedFileItem } from '../components/Dropzone';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { mergePdfs, getPdfInfo } from '../engine/pdfOps';
import { downloadFile } from '../utils/download';
import { GitMerge, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';

interface MergeToolProps {
  onBack: () => void;
}

export const MergeTool: React.FC<MergeToolProps> = ({ onBack }) => {
  const tool = TOOLS.find((t) => t.id === 'merge')!;
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [outputName, setOutputName] = useState('merged_document.pdf');
  const [isMerging, setIsMerging] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleFilesAdded = async (newFiles: File[]) => {
    const newItems: UploadedFileItem[] = [];
    for (const f of newFiles) {
      const buffer = await f.arrayBuffer();
      let pageCount: number | undefined;
      try {
        const info = await getPdfInfo(buffer);
        pageCount = info.pageCount;
      } catch (e) {
        // ignore if corrupt or non-pdf
      }
      newItems.push({
        id: Math.random().toString(36).substring(7),
        file: f,
        buffer,
        pageCount,
      });
    }
    setFiles((prev) => [...prev, ...newItems]);
    setIsSuccess(false);
  };

  const handleRemoveFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
    setIsSuccess(false);
  };

  const handleReorder = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= files.length) return;
    const updated = [...files];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);
    setFiles(updated);
    setIsSuccess(false);
  };

  const handleReset = () => {
    setFiles([]);
    setIsSuccess(false);
  };

  const handleMerge = async () => {
    if (files.length < 2) {
      alert('Please upload at least 2 PDF files to merge.');
      return;
    }

    setIsMerging(true);
    try {
      const buffers = files.map((f) => f.buffer);
      const mergedBytes = await mergePdfs(buffers);
      const filename = outputName.endsWith('.pdf') ? outputName : `${outputName}.pdf`;
      downloadFile(mergedBytes, filename);
      setIsSuccess(true);
    } catch (err: any) {
      alert('Merge failed: ' + (err.message || 'Unknown error'));
    } finally {
      setIsMerging(false);
    }
  };

  const totalPages = files.reduce((acc, f) => acc + (f.pageCount || 0), 0);

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <ToolHeader
        tool={tool}
        onBack={onBack}
        onReset={handleReset}
        hasFiles={files.length > 0}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left 2 Cols: Dropzone & File Reordering */}
        <div className="md:col-span-2 space-y-4">
          <Dropzone
            files={files}
            onFilesAdded={handleFilesAdded}
            onRemoveFile={handleRemoveFile}
            onReorderFiles={handleReorder}
            multiple={true}
            maxFiles={30}
            label="Drag & drop multiple PDFs to merge"
            sublabel="Files will be merged in the exact order shown below."
          />
        </div>

        {/* Right Col: Options & Merge CTA */}
        <div className="space-y-4">
          <div className="p-5 rounded-2xl bg-obsidian-900 border border-white/10 space-y-4">
            <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-brand-400" />
              <span>Merge Settings</span>
            </h3>

            {/* Document summary */}
            <div className="p-3 rounded-xl bg-obsidian-950 border border-white/5 space-y-1 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Total Documents:</span>
                <span className="font-semibold text-white">{files.length}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Total Est. Pages:</span>
                <span className="font-semibold text-brand-400">{totalPages}</span>
              </div>
            </div>

            {/* Output Filename */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">
                Output File Name
              </label>
              <input
                type="text"
                value={outputName}
                onChange={(e) => setOutputName(e.target.value)}
                placeholder="merged_document.pdf"
                className="w-full px-3 py-2 rounded-xl bg-obsidian-950 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-brand-500"
              />
            </div>

            {/* Merge CTA */}
            <button
              onClick={handleMerge}
              disabled={files.length < 2 || isMerging}
              className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg ${
                files.length >= 2 && !isMerging
                  ? 'bg-gradient-to-r from-brand-500 to-emerald-600 text-obsidian-950 hover:shadow-glow hover:scale-[1.02]'
                  : 'bg-white/10 text-slate-500 cursor-not-allowed'
              }`}
            >
              {isMerging ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Merging Documents...</span>
                </>
              ) : (
                <>
                  <GitMerge className="w-4 h-4" />
                  <span>Merge & Download</span>
                </>
              )}
            </button>

            {isSuccess && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>Merged PDF successfully downloaded!</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
