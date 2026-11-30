import React, { useState } from 'react';
import { Dropzone, UploadedFileItem } from '../components/Dropzone';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { addWatermark } from '../engine/pdfOps';
import { downloadFile } from '../utils/download';
import { Stamp, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';

interface WatermarkToolProps {
  onBack: () => void;
}

export const WatermarkTool: React.FC<WatermarkToolProps> = ({ onBack }) => {
  const tool = TOOLS.find((t) => t.id === 'watermark')!;
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
  const [fontSize, setFontSize] = useState(48);
  const [opacity, setOpacity] = useState(0.25);
  const [rotation, setRotation] = useState(45);
  const [colorPreset, setColorPreset] = useState<'gray' | 'red' | 'blue' | 'emerald'>('gray');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const colors = {
    gray: { r: 0.5, g: 0.5, b: 0.5 },
    red: { r: 0.9, g: 0.2, b: 0.2 },
    blue: { r: 0.1, g: 0.4, b: 0.9 },
    emerald: { r: 0.1, g: 0.7, b: 0.4 },
  };

  const handleFilesAdded = async (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    const file = newFiles[0];
    const buffer = await file.arrayBuffer();
    setFiles([{ id: '1', file, buffer }]);
    setIsSuccess(false);
  };

  const handleApply = async () => {
    if (files.length === 0 || !watermarkText.trim()) return;

    setIsProcessing(true);
    try {
      const resultBytes = await addWatermark(files[0].buffer, {
        text: watermarkText.trim(),
        fontSize,
        opacity,
        rotationDegrees: rotation,
        color: colors[colorPreset],
      });

      const name = `${files[0].file.name.replace(/\.pdf$/i, '')}_watermarked.pdf`;
      downloadFile(resultBytes, name);
      setIsSuccess(true);
    } catch (err: any) {
      alert('Watermark failed: ' + (err.message || 'Unknown error'));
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
            label="Upload PDF to Stamp Watermark"
            sublabel="Customizable text, opacity, angle, and colors."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Controls Column */}
          <div className="p-6 rounded-2xl bg-obsidian-900 border border-white/10 space-y-4">
            <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Watermark Configuration</span>
            </h3>

            {/* Text input */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Watermark Text</label>
              <input
                type="text"
                value={watermarkText}
                onChange={(e) => setWatermarkText(e.target.value)}
                placeholder="e.g. CONFIDENTIAL / DRAFT"
                className="w-full px-3 py-2.5 rounded-xl bg-obsidian-950 border border-white/10 text-white font-mono text-sm focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Color Presets */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Color Accent</label>
              <div className="flex gap-2">
                {(['gray', 'red', 'blue', 'emerald'] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColorPreset(c)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold capitalize border transition-all ${
                      colorPreset === c
                        ? 'border-amber-400 bg-amber-400/10 text-amber-300'
                        : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Font Size slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-300">
                <span>Font Size</span>
                <span className="font-mono text-amber-400">{fontSize}px</span>
              </div>
              <input
                type="range"
                min="18"
                max="80"
                value={fontSize}
                onChange={(e) => setFontSize(parseInt(e.target.value, 10))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>

            {/* Opacity slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-300">
                <span>Opacity</span>
                <span className="font-mono text-amber-400">{Math.round(opacity * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="0.8"
                step="0.05"
                value={opacity}
                onChange={(e) => setOpacity(parseFloat(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>

            {/* Rotation slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-300">
                <span>Angle / Rotation</span>
                <span className="font-mono text-amber-400">{rotation}°</span>
              </div>
              <input
                type="range"
                min="-90"
                max="90"
                value={rotation}
                onChange={(e) => setRotation(parseInt(e.target.value, 10))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>

            <button
              onClick={handleApply}
              disabled={isProcessing || !watermarkText.trim()}
              className="w-full py-3.5 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-orange-600 text-obsidian-950 flex items-center justify-center gap-2 transition-all shadow-lg hover:scale-[1.02]"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Stamping Document...</span>
                </>
              ) : (
                <>
                  <Stamp className="w-4 h-4" />
                  <span>Apply & Download</span>
                </>
              )}
            </button>

            {isSuccess && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>Watermarked PDF successfully downloaded!</span>
              </div>
            )}
          </div>

          {/* Live Preview Column */}
          <div className="p-6 rounded-2xl bg-obsidian-900 border border-white/10 flex flex-col items-center justify-center">
            <p className="text-xs text-slate-400 mb-4 font-mono">Live Visual Preview</p>
            <div className="relative w-64 h-80 bg-white rounded-lg shadow-2xl overflow-hidden flex items-center justify-center border border-slate-300 select-none">
              <div className="w-full h-full p-4 flex flex-col justify-between opacity-30 pointer-events-none">
                <div className="h-3 w-1/2 bg-slate-800 rounded"></div>
                <div className="space-y-2">
                  <div className="h-2 w-full bg-slate-700 rounded"></div>
                  <div className="h-2 w-5/6 bg-slate-700 rounded"></div>
                  <div className="h-2 w-4/6 bg-slate-700 rounded"></div>
                </div>
                <div className="h-2 w-1/3 bg-slate-600 rounded"></div>
              </div>

              {/* Watermark overlay */}
              <div
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
                style={{
                  transform: `rotate(${rotation}deg)`,
                }}
              >
                <span
                  style={{
                    fontSize: `${fontSize * 0.5}px`,
                    opacity,
                    color:
                      colorPreset === 'red'
                        ? '#EF4444'
                        : colorPreset === 'blue'
                        ? '#3B82F6'
                        : colorPreset === 'emerald'
                        ? '#10B981'
                        : '#6B7280',
                  }}
                  className="font-extrabold tracking-widest uppercase font-mono select-none"
                >
                  {watermarkText || 'WATERMARK'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
