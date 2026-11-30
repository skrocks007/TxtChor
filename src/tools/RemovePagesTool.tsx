import React, { useState } from 'react';
import { Dropzone, UploadedFileItem } from '../components/Dropzone';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { removePages, getPdfInfo, parsePageRangeString } from '../engine/pdfOps';
import { downloadFile } from '../utils/download';
import { Trash2, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';

interface RemovePagesToolProps {
  onBack: () => void;
}

export const RemovePagesTool: React.FC<RemovePagesToolProps> = ({ onBack }) => {
  const tool = TOOLS.find((t) => t.id === 'remove-pages')!;
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [pagesInput, setPagesInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleFilesAdded = async (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    const file = newFiles[0];
    const buffer = await file.arrayBuffer();
    const info = await getPdfInfo(buffer);
    setFiles([{ id: '1', file, buffer, pageCount: info.pageCount }]);
    setPagesInput(`${info.pageCount}`);
    setIsSuccess(false);
  };

  const total = files[0]?.pageCount || 0;
  const parsedToRemove = parsePageRangeString(pagesInput, total);
  const remainingCount = Math.max(0, total - parsedToRemove.length);

  const handleRemove = async () => {
    if (files.length === 0 || parsedToRemove.length === 0) return;

    if (parsedToRemove.length >= total) {
      alert('You cannot remove all pages from a document. At least one page must remain.');
      return;
    }

    setIsProcessing(true);
    try {
      const result = await removePages(files[0].buffer, parsedToRemove);
      const name = `${files[0].file.name.replace(/\.pdf$/i, '')}_trimmed.pdf`;
      downloadFile(result, name);
      setIsSuccess(true);
    } catch (err: any) {
      alert('Failed to remove pages: ' + (err.message || 'Unknown error'));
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
            label="Upload PDF to Remove Pages"
            sublabel="Specify pages or ranges to cleanly delete."
          />
        </div>
      ) : (
        <div className="max-w-md mx-auto p-6 rounded-2xl bg-obsidian-900 border border-white/10 space-y-5">
          <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-rose-400" />
            <span>Removal Settings</span>
          </h3>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">
              Pages to Delete (Total {total} pages):
            </label>
            <input
              type="text"
              value={pagesInput}
              onChange={(e) => setPagesInput(e.target.value)}
              placeholder="e.g. 1, 3-5"
              className="w-full px-4 py-3 rounded-xl bg-obsidian-950 border border-white/10 text-white font-mono text-sm focus:outline-none focus:border-rose-500"
            />
          </div>

          <div className="p-3.5 rounded-xl bg-obsidian-950 border border-white/5 space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Removing:</span>
              <span className="font-bold text-rose-400">
                {parsedToRemove.length} {parsedToRemove.length === 1 ? 'page' : 'pages'} [
                {parsedToRemove.map((i) => i + 1).join(', ')}]
              </span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Remaining Pages:</span>
              <span className="font-bold text-white">{remainingCount} pages</span>
            </div>
          </div>

          <button
            onClick={handleRemove}
            disabled={isProcessing || parsedToRemove.length === 0}
            className="w-full py-3.5 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-rose-500 to-red-600 text-white flex items-center justify-center gap-2 transition-all shadow-lg hover:scale-[1.02] disabled:opacity-50"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Removing Pages...</span>
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4" />
                <span>Delete Pages & Download</span>
              </>
            )}
          </button>

          {isSuccess && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>Trimmed PDF downloaded successfully!</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
