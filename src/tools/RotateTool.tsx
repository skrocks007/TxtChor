import React, { useState } from 'react';
import { Dropzone, UploadedFileItem } from '../components/Dropzone';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { rotatePdf, getPdfInfo, parsePageRangeString } from '../engine/pdfOps';
import { downloadFile } from '../utils/download';
import { RotateCw, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';

interface RotateToolProps {
  onBack: () => void;
}

export const RotateTool: React.FC<RotateToolProps> = ({ onBack }) => {
  const tool = TOOLS.find((t) => t.id === 'rotate')!;
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [angle, setAngle] = useState<number>(90);
  const [scope, setScope] = useState<'all' | 'custom'>('all');
  const [rangeInput, setRangeInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleFilesAdded = async (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    const file = newFiles[0];
    const buffer = await file.arrayBuffer();
    const info = await getPdfInfo(buffer);
    setFiles([{ id: '1', file, buffer, pageCount: info.pageCount }]);
    setRangeInput(`1-${info.pageCount}`);
    setIsSuccess(false);
  };

  const handleRotate = async () => {
    if (files.length === 0) return;
    const file = files[0];
    const total = file.pageCount || 1;

    setIsProcessing(true);
    try {
      let targets: number[] | undefined;
      if (scope === 'custom') {
        targets = parsePageRangeString(rangeInput, total);
        if (targets.length === 0) {
          alert('Please enter a valid page range.');
          setIsProcessing(false);
          return;
        }
      }

      const result = await rotatePdf(file.buffer, angle, targets);
      const name = `${file.file.name.replace(/\.pdf$/i, '')}_rotated.pdf`;
      downloadFile(result, name);
      setIsSuccess(true);
    } catch (err: any) {
      alert('Rotation failed: ' + (err.message || 'Unknown error'));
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
            label="Upload PDF to Rotate Pages"
            sublabel="Clockwise 90°, 180°, or 270° for all or specific pages."
          />
        </div>
      ) : (
        <div className="max-w-md mx-auto p-6 rounded-2xl bg-obsidian-900 border border-white/10 space-y-5">
          <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-400" />
            <span>Rotation Settings</span>
          </h3>

          {/* Angle Buttons */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Rotation Angle</label>
            <div className="grid grid-cols-3 gap-2 text-xs">
              {[90, 180, 270].map((deg) => (
                <button
                  key={deg}
                  type="button"
                  onClick={() => setAngle(deg)}
                  className={`py-2.5 rounded-xl border font-bold transition-all ${
                    angle === deg
                      ? 'border-brand-400 bg-brand-400/10 text-brand-300'
                      : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  +{deg}°
                </button>
              ))}
            </div>
          </div>

          {/* Scope Selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Pages to Rotate</label>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setScope('all')}
                className={`py-2 rounded-xl border font-medium transition-all ${
                  scope === 'all'
                    ? 'border-brand-400 bg-brand-400/10 text-brand-300 font-bold'
                    : 'border-white/10 bg-white/5 text-slate-400'
                }`}
              >
                All Pages ({files[0].pageCount})
              </button>
              <button
                type="button"
                onClick={() => setScope('custom')}
                className={`py-2 rounded-xl border font-medium transition-all ${
                  scope === 'custom'
                    ? 'border-brand-400 bg-brand-400/10 text-brand-300 font-bold'
                    : 'border-white/10 bg-white/5 text-slate-400'
                }`}
              >
                Custom Range
              </button>
            </div>
          </div>

          {scope === 'custom' && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Page Range (e.g. 1, 3-5)</label>
              <input
                type="text"
                value={rangeInput}
                onChange={(e) => setRangeInput(e.target.value)}
                placeholder="e.g. 1, 3-5"
                className="w-full px-3 py-2 rounded-xl bg-obsidian-950 border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-brand-500"
              />
            </div>
          )}

          <button
            onClick={handleRotate}
            disabled={isProcessing}
            className="w-full py-3.5 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-brand-500 to-emerald-600 text-obsidian-950 flex items-center justify-center gap-2 transition-all shadow-glow hover:scale-[1.02]"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Rotating Pages...</span>
              </>
            ) : (
              <>
                <RotateCw className="w-4 h-4" />
                <span>Rotate & Download</span>
              </>
            )}
          </button>

          {isSuccess && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>Rotated PDF downloaded successfully!</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
