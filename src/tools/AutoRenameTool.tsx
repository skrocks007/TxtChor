import React, { useState } from 'react';
import { Dropzone, UploadedFileItem } from '../components/Dropzone';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { autoRenamePdf } from '../engine/pdfOps';
import { downloadFile } from '../utils/download';
import { Tag, Loader2, Sparkles, CheckCircle2, Pencil } from 'lucide-react';

interface AutoRenameToolProps {
  onBack: () => void;
}

export const AutoRenameTool: React.FC<AutoRenameToolProps> = ({ onBack }) => {
  const tool = TOOLS.find((t) => t.id === 'auto-rename')!;
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [suggestedName, setSuggestedName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleFilesAdded = async (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    const file = newFiles[0];
    const buffer = await file.arrayBuffer();
    setFiles([{ id: '1', file, buffer }]);
    setIsSuccess(false);

    setIsProcessing(true);
    try {
      const name = await autoRenamePdf(buffer, file.name);
      setSuggestedName(name);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (files.length === 0 || !suggestedName) return;
    const finalName = suggestedName.endsWith('.pdf') ? suggestedName : `${suggestedName}.pdf`;
    downloadFile(new Uint8Array(files[0].buffer), finalName);
    setIsSuccess(true);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <ToolHeader
        tool={tool}
        onBack={onBack}
        onReset={() => {
          setFiles([]);
          setSuggestedName('');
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
            label="Upload PDF for Smart Renaming"
            sublabel="Analyzes document title, headers, and first page content to generate standardized filenames."
          />
        </div>
      ) : (
        <div className="max-w-xl mx-auto space-y-6">
          <div className="p-6 rounded-2xl bg-obsidian-900 border border-white/10 space-y-5">
            <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
              <Tag className="w-4 h-4 text-cyan-400" />
              <span>Intelligent Filename Suggestion</span>
            </h3>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Generated File Title</label>
              <div className="relative">
                <input
                  type="text"
                  value={suggestedName}
                  onChange={(e) => setSuggestedName(e.target.value)}
                  placeholder="Analyzing document..."
                  className="w-full bg-obsidian-950 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500/50"
                />
                <Pencil className="w-4 h-4 text-slate-500 absolute right-3.5 top-3" />
              </div>
              <p className="text-[11px] text-slate-500">
                Original: <span className="font-mono text-slate-400">{files[0].file.name}</span>
              </p>
            </div>

            <div className="pt-2">
              <button
                onClick={handleDownload}
                disabled={isProcessing || !suggestedName}
                className="w-full py-3 px-4 rounded-xl font-medium text-sm text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 shadow-lg shadow-cyan-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Analyzing Header Content...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Save with New Filename</span>
                  </>
                )}
              </button>
            </div>

            {isSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3 text-emerald-400 text-xs">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Downloaded with new standardized filename!</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
