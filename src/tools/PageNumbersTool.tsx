import React, { useState } from 'react';
import { Dropzone, UploadedFileItem } from '../components/Dropzone';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { addPageNumbers } from '../engine/pdfOps';
import { PageNumberOptions } from '../engine/types';
import { downloadFile } from '../utils/download';
import { Hash, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';

interface PageNumbersToolProps {
  onBack: () => void;
}

export const PageNumbersTool: React.FC<PageNumbersToolProps> = ({ onBack }) => {
  const tool = TOOLS.find((t) => t.id === 'page-numbers')!;
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [position, setPosition] = useState<PageNumberOptions['position']>('bottom-center');
  const [format, setFormat] = useState<PageNumberOptions['format']>('Page X of Y');
  const [fontSize, setFontSize] = useState(11);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleFilesAdded = async (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    const file = newFiles[0];
    const buffer = await file.arrayBuffer();
    setFiles([{ id: '1', file, buffer }]);
    setIsSuccess(false);
  };

  const handleApply = async () => {
    if (files.length === 0) return;

    setIsProcessing(true);
    try {
      const resultBytes = await addPageNumbers(files[0].buffer, {
        position,
        format,
        fontSize,
      });

      const name = `${files[0].file.name.replace(/\.pdf$/i, '')}_numbered.pdf`;
      downloadFile(resultBytes, name);
      setIsSuccess(true);
    } catch (err: any) {
      alert('Adding page numbers failed: ' + (err.message || 'Unknown error'));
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
            label="Upload PDF to Insert Page Numbers"
            sublabel="Headers, footers, customizable formats, and font sizes."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Controls Column */}
          <div className="p-6 rounded-2xl bg-obsidian-900 border border-white/10 space-y-4">
            <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Pagination Settings</span>
            </h3>

            {/* Position Picker Grid */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Position</label>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {[
                  { id: 'top-left', label: 'Top Left' },
                  { id: 'top-center', label: 'Top Center' },
                  { id: 'top-right', label: 'Top Right' },
                  { id: 'bottom-left', label: 'Bottom Left' },
                  { id: 'bottom-center', label: 'Bottom Center' },
                  { id: 'bottom-right', label: 'Bottom Right' },
                ].map((pos) => (
                  <button
                    key={pos.id}
                    type="button"
                    onClick={() => setPosition(pos.id as any)}
                    className={`py-2 px-1 rounded-xl text-center border font-medium transition-all ${
                      position === pos.id
                        ? 'border-amber-400 bg-amber-400/10 text-amber-300 font-bold'
                        : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {pos.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Format Picker */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Format Template</label>
              <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                {(['Page X of Y', 'X / Y', 'X'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setFormat(fmt)}
                    className={`py-2 rounded-xl text-center border transition-all ${
                      format === fmt
                        ? 'border-amber-400 bg-amber-400/10 text-amber-300 font-bold'
                        : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>

            {/* Font Size */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-300">
                <span>Font Size</span>
                <span className="font-mono text-amber-400">{fontSize}px</span>
              </div>
              <input
                type="range"
                min="8"
                max="18"
                value={fontSize}
                onChange={(e) => setFontSize(parseInt(e.target.value, 10))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>

            <button
              onClick={handleApply}
              disabled={isProcessing}
              className="w-full py-3.5 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-yellow-600 text-obsidian-950 flex items-center justify-center gap-2 transition-all shadow-lg hover:scale-[1.02]"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Numbering Pages...</span>
                </>
              ) : (
                <>
                  <Hash className="w-4 h-4" />
                  <span>Insert & Download</span>
                </>
              )}
            </button>

            {isSuccess && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>Numbered PDF successfully downloaded!</span>
              </div>
            )}
          </div>

          {/* Visual Preview Column */}
          <div className="p-6 rounded-2xl bg-obsidian-900 border border-white/10 flex flex-col items-center justify-center">
            <p className="text-xs text-slate-400 mb-4 font-mono">Position Preview</p>
            <div className="relative w-60 h-80 bg-white rounded-lg shadow-2xl p-4 flex flex-col justify-between border border-slate-300 select-none">
              {/* Top positions */}
              <div className="flex justify-between items-center text-[10px] font-mono text-slate-800">
                <span className={position === 'top-left' ? 'font-bold text-amber-600 ring-2 ring-amber-500 rounded px-1' : 'opacity-0'}>
                  {format.replace('X', '1').replace('Y', '5')}
                </span>
                <span className={position === 'top-center' ? 'font-bold text-amber-600 ring-2 ring-amber-500 rounded px-1' : 'opacity-0'}>
                  {format.replace('X', '1').replace('Y', '5')}
                </span>
                <span className={position === 'top-right' ? 'font-bold text-amber-600 ring-2 ring-amber-500 rounded px-1' : 'opacity-0'}>
                  {format.replace('X', '1').replace('Y', '5')}
                </span>
              </div>

              {/* Dummy text */}
              <div className="space-y-2 opacity-30">
                <div className="h-2 w-full bg-slate-700 rounded"></div>
                <div className="h-2 w-5/6 bg-slate-700 rounded"></div>
                <div className="h-2 w-4/6 bg-slate-700 rounded"></div>
              </div>

              {/* Bottom positions */}
              <div className="flex justify-between items-center text-[10px] font-mono text-slate-800">
                <span className={position === 'bottom-left' ? 'font-bold text-amber-600 ring-2 ring-amber-500 rounded px-1' : 'opacity-0'}>
                  {format.replace('X', '1').replace('Y', '5')}
                </span>
                <span className={position === 'bottom-center' ? 'font-bold text-amber-600 ring-2 ring-amber-500 rounded px-1' : 'opacity-0'}>
                  {format.replace('X', '1').replace('Y', '5')}
                </span>
                <span className={position === 'bottom-right' ? 'font-bold text-amber-600 ring-2 ring-amber-500 rounded px-1' : 'opacity-0'}>
                  {format.replace('X', '1').replace('Y', '5')}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
