import React, { useState, useRef, useEffect } from 'react';
import { Dropzone, UploadedFileItem } from '../components/Dropzone';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { addImageToPdf, getPdfInfo } from '../engine/pdfOps';
import { downloadFile } from '../utils/download';
import { PenLine, RotateCcw, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';

interface SignToolProps {
  onBack: () => void;
}

export const SignTool: React.FC<SignToolProps> = ({ onBack }) => {
  const tool = TOOLS.find((t) => t.id === 'sign')!;
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [pageCount, setPageCount] = useState(1);
  const [targetPage, setTargetPage] = useState(0);
  const [position, setPosition] = useState<'bottom-right' | 'bottom-left' | 'center'>('bottom-right');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);

  const handleFilesAdded = async (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    const file = newFiles[0];
    const buffer = await file.arrayBuffer();
    setFiles([{ id: '1', file, buffer }]);

    const info = await getPdfInfo(buffer);
    setPageCount(info.pageCount);
    setTargetPage(info.pageCount - 1); // default to last page for signature
    setIsSuccess(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0284c7'; // clean navy blue ink
    setIsDrawing(true);
    setHasDrawn(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const handleSign = async () => {
    if (files.length === 0 || !canvasRef.current || !hasDrawn) {
      alert('Please draw your signature first on the pad.');
      return;
    }

    setIsProcessing(true);
    try {
      const canvas = canvasRef.current;
      const dataUrl = canvas.toDataURL('image/png');
      const res = await fetch(dataUrl);
      const signaturePngBuffer = await res.arrayBuffer();

      // Standard box positioning
      let x = 380;
      let y = 60;
      if (position === 'bottom-left') {
        x = 60;
        y = 60;
      } else if (position === 'center') {
        x = 220;
        y = 350;
      }

      const signedBytes = await addImageToPdf(
        files[0].buffer,
        signaturePngBuffer,
        true,
        targetPage,
        { x, y, width: 160, height: 60 }
      );

      const filename = `${files[0].file.name.replace(/\.pdf$/i, '')}_signed.pdf`;
      downloadFile(signedBytes, filename);
      setIsSuccess(true);
    } catch (err: any) {
      alert('Signing failed: ' + (err.message || 'Unknown error'));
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
          clearCanvas();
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
            label="Upload Document to Sign"
            sublabel="Draw your digital ink signature and stamp directly onto agreements or forms."
          />
        </div>
      ) : (
        <div className="max-w-xl mx-auto space-y-6">
          <div className="p-6 rounded-2xl bg-obsidian-900 border border-white/10 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
                <PenLine className="w-4 h-4 text-amber-400" />
                <span>Draw Signature Pad</span>
              </h3>

              <button
                onClick={clearCanvas}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-xs text-slate-300 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                <span>Clear</span>
              </button>
            </div>

            {/* Signature Canvas */}
            <div className="rounded-xl border border-white/15 bg-white overflow-hidden shadow-inner">
              <canvas
                ref={canvasRef}
                width={500}
                height={160}
                className="w-full h-40 cursor-crosshair touch-none"
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
              />
            </div>
            <p className="text-[11px] text-slate-500 text-center">
              Draw inside the white box using mouse or finger. Ink color: Professional Deep Navy.
            </p>

            {/* Placement Options */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <label className="text-slate-300 font-medium block mb-1.5">Stamp On Page</label>
                <select
                  value={targetPage}
                  onChange={(e) => setTargetPage(parseInt(e.target.value, 10))}
                  className="w-full bg-obsidian-950 border border-white/10 rounded-xl px-3 py-2 text-white"
                >
                  {Array.from({ length: pageCount }).map((_, idx) => (
                    <option key={idx} value={idx}>
                      Page {idx + 1} {idx === pageCount - 1 ? '(Last Page)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-300 font-medium block mb-1.5">Stamp Placement</label>
                <select
                  value={position}
                  onChange={(e) => setPosition(e.target.value as any)}
                  className="w-full bg-obsidian-950 border border-white/10 rounded-xl px-3 py-2 text-white"
                >
                  <option value="bottom-right">Bottom Right (Standard)</option>
                  <option value="bottom-left">Bottom Left</option>
                  <option value="center">Centered</option>
                </select>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={handleSign}
                disabled={isProcessing || !hasDrawn}
                className="w-full py-3 px-4 rounded-xl font-medium text-sm text-white bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Stamping Signature...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Stamp Signature & Download PDF</span>
                  </>
                )}
              </button>
            </div>

            {isSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3 text-emerald-400 text-xs">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Signed PDF downloaded successfully!</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
