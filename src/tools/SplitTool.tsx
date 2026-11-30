import React, { useState } from 'react';
import { Dropzone, UploadedFileItem } from '../components/Dropzone';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { parsePageRangeString, splitPdf, getPdfInfo, reorganizePdf } from '../engine/pdfOps';
import { PageReorderItem } from '../engine/types';
import { downloadFile } from '../utils/download';
import { Scissors, Loader2, Sparkles, CheckCircle2, RotateCw, Trash2 } from 'lucide-react';
import JSZip from 'jszip';

interface SplitToolProps {
  onBack: () => void;
}

export const SplitTool: React.FC<SplitToolProps> = ({ onBack }) => {
  const tool = TOOLS.find((t) => t.id === 'split')!;
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [rangeInput, setRangeInput] = useState('');
  const [splitMode, setSplitMode] = useState<'range' | 'all' | 'custom'>('range');
  const [pageConfigs, setPageConfigs] = useState<PageReorderItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleFilesAdded = async (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    const file = newFiles[0];
    const buffer = await file.arrayBuffer();
    const info = await getPdfInfo(buffer);

    const item: UploadedFileItem = {
      id: Math.random().toString(36).substring(7),
      file,
      buffer,
      pageCount: info.pageCount,
    };
    setFiles([item]);
    setRangeInput(`1-${Math.min(info.pageCount, 3)}`);

    // Initialize custom page grid configs
    const initialConfigs: PageReorderItem[] = [];
    for (let i = 0; i < info.pageCount; i++) {
      initialConfigs.push({ originalPageIndex: i, rotation: 0 });
    }
    setPageConfigs(initialConfigs);
    setIsSuccess(false);
  };

  const handleReset = () => {
    setFiles([]);
    setRangeInput('');
    setPageConfigs([]);
    setIsSuccess(false);
  };

  const handleRotatePage = (index: number) => {
    setPageConfigs((prev) =>
      prev.map((p, idx) => (idx === index ? { ...p, rotation: (p.rotation + 90) % 360 } : p))
    );
  };

  const handleDeletePage = (index: number) => {
    setPageConfigs((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleExecute = async () => {
    if (files.length === 0) return;
    const fileItem = files[0];
    const totalPages = fileItem.pageCount || 1;

    setIsProcessing(true);
    try {
      if (splitMode === 'range') {
        const indices = parsePageRangeString(rangeInput, totalPages);
        if (indices.length === 0) {
          alert('Please enter a valid page range (e.g. 1-3, 5).');
          setIsProcessing(false);
          return;
        }
        const splitBytes = await splitPdf(fileItem.buffer, indices);
        const name = `${fileItem.file.name.replace(/\.pdf$/i, '')}_extracted.pdf`;
        downloadFile(splitBytes, name);
      } else if (splitMode === 'all') {
        // Zip every page as individual PDF
        const zip = new JSZip();
        for (let i = 0; i < totalPages; i++) {
          const singlePage = await splitPdf(fileItem.buffer, [i]);
          const numStr = String(i + 1).padStart(3, '0');
          zip.file(`page_${numStr}.pdf`, singlePage);
        }
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        downloadFile(zipBlob, `${fileItem.file.name.replace(/\.pdf$/i, '')}_pages.zip`, 'application/zip');
      } else {
        // Custom visual manager (rotate/reorganize/delete)
        if (pageConfigs.length === 0) {
          alert('At least one page must be kept.');
          setIsProcessing(false);
          return;
        }
        const newBytes = await reorganizePdf(fileItem.buffer, pageConfigs);
        const name = `${fileItem.file.name.replace(/\.pdf$/i, '')}_custom.pdf`;
        downloadFile(newBytes, name);
      }

      setIsSuccess(true);
    } catch (err: any) {
      alert('Operation failed: ' + (err.message || 'Unknown error'));
    } finally {
      setIsProcessing(false);
    }
  };

  const totalPages = files[0]?.pageCount || 0;
  const parsedRangeIndices = parsePageRangeString(rangeInput, totalPages);

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <ToolHeader
        tool={tool}
        onBack={onBack}
        onReset={handleReset}
        hasFiles={files.length > 0}
      />

      {files.length === 0 ? (
        <div className="max-w-xl mx-auto mt-8">
          <Dropzone
            files={files}
            onFilesAdded={handleFilesAdded}
            onRemoveFile={() => {}}
            label="Upload PDF to Split & Manage Pages"
            sublabel="Extract ranges, burst into individual pages, or rotate & reorder visually."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main Work Area */}
          <div className="md:col-span-2 space-y-4">
            {/* Mode Selector Tabs */}
            <div className="flex rounded-xl bg-obsidian-900 border border-white/10 p-1 text-xs">
              <button
                onClick={() => setSplitMode('range')}
                className={`flex-1 py-2 rounded-lg font-medium transition-all ${
                  splitMode === 'range' ? 'bg-cyan-500/20 text-cyan-400 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Page Range
              </button>
              <button
                onClick={() => setSplitMode('all')}
                className={`flex-1 py-2 rounded-lg font-medium transition-all ${
                  splitMode === 'all' ? 'bg-cyan-500/20 text-cyan-400 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Burst All Pages (ZIP)
              </button>
              <button
                onClick={() => setSplitMode('custom')}
                className={`flex-1 py-2 rounded-lg font-medium transition-all ${
                  splitMode === 'custom' ? 'bg-cyan-500/20 text-cyan-400 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Visual Page Grid
              </button>
            </div>

            {/* Mode Content */}
            {splitMode === 'range' && (
              <div className="p-6 rounded-2xl bg-obsidian-900 border border-white/10 space-y-4">
                <label className="text-xs font-semibold text-slate-300 block">
                  Enter Page Range to Extract (1 to {totalPages}):
                </label>
                <input
                  type="text"
                  value={rangeInput}
                  onChange={(e) => setRangeInput(e.target.value)}
                  placeholder="e.g. 1-3, 5, 8"
                  className="w-full px-4 py-3 rounded-xl bg-obsidian-950 border border-white/10 text-white font-mono text-sm focus:outline-none focus:border-cyan-500"
                />
                <p className="text-xs text-slate-400">
                  Selected <span className="font-bold text-cyan-400">{parsedRangeIndices.length}</span> of {totalPages} pages: [
                  {parsedRangeIndices.map((i) => i + 1).join(', ')}]
                </p>
              </div>
            )}

            {splitMode === 'all' && (
              <div className="p-6 rounded-2xl bg-obsidian-900 border border-white/10 space-y-2 text-center">
                <Scissors className="w-8 h-8 text-cyan-400 mx-auto" />
                <h4 className="text-sm font-bold text-white">Burst Document into {totalPages} Single Pages</h4>
                <p className="text-xs text-slate-400">
                  Every page will be saved as an independent PDF and bundled in a clean, organized ZIP archive.
                </p>
              </div>
            )}

            {splitMode === 'custom' && (
              <div className="p-4 rounded-2xl bg-obsidian-900 border border-white/10 space-y-3">
                <div className="flex justify-between items-center text-xs text-slate-400">
                  <span>Pages remaining: {pageConfigs.length}</span>
                  <span>Rotate or delete individual pages</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-80 overflow-y-auto pr-1">
                  {pageConfigs.map((cfg, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-obsidian-950 border border-white/10 flex flex-col justify-between space-y-3 group"
                    >
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="font-bold text-cyan-400">Page {cfg.originalPageIndex + 1}</span>
                        {cfg.rotation > 0 && (
                          <span className="text-[10px] text-amber-400 font-semibold">{cfg.rotation}°</span>
                        )}
                      </div>

                      <div className="flex items-center justify-center gap-2 pt-1 border-t border-white/5">
                        <button
                          type="button"
                          onClick={() => handleRotatePage(idx)}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-cyan-400 transition-colors"
                          title="Rotate 90° Clockwise"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePage(idx)}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 transition-colors"
                          title="Delete Page"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Col: Action Box */}
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-obsidian-900 border border-white/10 space-y-4">
              <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span>Execution Summary</span>
              </h3>

              <div className="p-3 rounded-xl bg-obsidian-950 border border-white/5 space-y-1.5 text-xs font-mono">
                <div className="flex justify-between text-slate-400">
                  <span>Source File:</span>
                  <span className="text-white truncate max-w-[120px]">{files[0].file.name}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Total Pages:</span>
                  <span className="text-white">{totalPages}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Target Mode:</span>
                  <span className="text-cyan-400 uppercase font-bold">{splitMode}</span>
                </div>
              </div>

              <button
                onClick={handleExecute}
                disabled={isProcessing}
                className="w-full py-3.5 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-cyan-500 to-blue-600 text-obsidian-950 flex items-center justify-center gap-2 transition-all shadow-glow-cyan hover:scale-[1.02]"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing Pages...</span>
                  </>
                ) : (
                  <>
                    <Scissors className="w-4 h-4" />
                    <span>Extract & Download</span>
                  </>
                )}
              </button>

              {isSuccess && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>Operation completed successfully!</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
