import React, { useState } from 'react';
import { Dropzone, UploadedFileItem } from '../components/Dropzone';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { addImageToPdf, getPdfInfo } from '../engine/pdfOps';
import { downloadFile } from '../utils/download';
import { PenTool, Loader2, Sparkles, CheckCircle2, Upload } from 'lucide-react';

interface AddImageToolProps {
  onBack: () => void;
}

export const AddImageTool: React.FC<AddImageToolProps> = ({ onBack }) => {
  const tool = TOOLS.find((t) => t.id === 'add-image')!;
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageBuffer, setImageBuffer] = useState<ArrayBuffer | null>(null);
  const [targetPage, setTargetPage] = useState(1);
  const [stampWidth, setStampWidth] = useState(150);
  const [stampHeight, setStampHeight] = useState(75);
  const [positionX, setPositionX] = useState(100);
  const [positionY, setPositionY] = useState(100);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handlePdfAdded = async (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    const file = newFiles[0];
    const buffer = await file.arrayBuffer();
    const info = await getPdfInfo(buffer);
    setFiles([{ id: '1', file, buffer, pageCount: info.pageCount }]);
    setIsSuccess(false);
  };

  const handleImageSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const img = e.target.files[0];
      const buf = await img.arrayBuffer();
      setImageFile(img);
      setImageBuffer(buf);
      setIsSuccess(false);
    }
  };

  const handleStamp = async () => {
    if (files.length === 0 || !imageBuffer || !imageFile) return;

    setIsProcessing(true);
    try {
      const isPng = imageFile.type.includes('png') || imageFile.name.toLowerCase().endsWith('.png');
      const result = await addImageToPdf(
        files[0].buffer,
        imageBuffer,
        isPng,
        targetPage - 1, // 0-based
        {
          x: positionX,
          y: positionY,
          width: stampWidth,
          height: stampHeight,
        }
      );

      const name = `${files[0].file.name.replace(/\.pdf$/i, '')}_stamped.pdf`;
      downloadFile(result, name);
      setIsSuccess(true);
    } catch (err: any) {
      alert('Stamping failed: ' + (err.message || 'Unknown error'));
    } finally {
      setIsProcessing(false);
    }
  };

  const totalPages = files[0]?.pageCount || 1;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <ToolHeader
        tool={tool}
        onBack={onBack}
        onReset={() => {
          setFiles([]);
          setImageFile(null);
          setImageBuffer(null);
          setIsSuccess(false);
        }}
        hasFiles={files.length > 0}
      />

      {files.length === 0 ? (
        <div className="max-w-xl mx-auto mt-8">
          <Dropzone
            files={files}
            onFilesAdded={handlePdfAdded}
            onRemoveFile={() => {}}
            label="Upload PDF Document"
            sublabel="Select the PDF you want to stamp an image or signature onto."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Controls */}
          <div className="p-6 rounded-2xl bg-obsidian-900 border border-white/10 space-y-4">
            <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Image & Stamp Positioning</span>
            </h3>

            {/* Image Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Select Image (PNG / JPG / Signature)</label>
              <label className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-white/20 bg-obsidian-950 text-xs font-medium text-amber-400 hover:border-amber-400 cursor-pointer transition-all">
                <Upload className="w-4 h-4" />
                <span>{imageFile ? imageFile.name : 'Choose image file...'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg"
                  className="hidden"
                  onChange={handleImageSelected}
                />
              </label>
            </div>

            {/* Target Page */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-300">
                <span>Target Page</span>
                <span className="font-mono text-amber-400">Page {targetPage} of {totalPages}</span>
              </div>
              <input
                type="range"
                min="1"
                max={totalPages}
                value={targetPage}
                onChange={(e) => setTargetPage(parseInt(e.target.value, 10))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>

            {/* Width & Height */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-300">
                  <span>Width</span>
                  <span className="font-mono text-amber-400">{stampWidth}pt</span>
                </div>
                <input
                  type="range"
                  min="30"
                  max="350"
                  value={stampWidth}
                  onChange={(e) => setStampWidth(parseInt(e.target.value, 10))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-300">
                  <span>Height</span>
                  <span className="font-mono text-amber-400">{stampHeight}pt</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="250"
                  value={stampHeight}
                  onChange={(e) => setStampHeight(parseInt(e.target.value, 10))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>
            </div>

            {/* Position X and Y */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-300">
                  <span>Position X</span>
                  <span className="font-mono text-amber-400">{positionX}pt</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="450"
                  value={positionX}
                  onChange={(e) => setPositionX(parseInt(e.target.value, 10))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-300">
                  <span>Position Y (From Bottom)</span>
                  <span className="font-mono text-amber-400">{positionY}pt</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="650"
                  value={positionY}
                  onChange={(e) => setPositionY(parseInt(e.target.value, 10))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>
            </div>

            <button
              onClick={handleStamp}
              disabled={isProcessing || !imageBuffer}
              className="w-full py-3.5 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-rose-600 text-obsidian-950 flex items-center justify-center gap-2 transition-all shadow-lg hover:scale-[1.02] disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Stamping Image...</span>
                </>
              ) : (
                <>
                  <PenTool className="w-4 h-4" />
                  <span>Stamp Image & Download</span>
                </>
              )}
            </button>

            {isSuccess && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>Stamped PDF downloaded successfully!</span>
              </div>
            )}
          </div>

          {/* Placement Preview */}
          <div className="p-6 rounded-2xl bg-obsidian-900 border border-white/10 flex flex-col items-center justify-center">
            <p className="text-xs text-slate-400 mb-4 font-mono">Page Placement Preview</p>
            <div className="relative w-60 h-80 bg-white rounded-lg shadow-2xl p-4 border border-slate-300 select-none overflow-hidden">
              <div className="w-full h-full space-y-2 opacity-25">
                <div className="h-3 w-1/2 bg-slate-800 rounded"></div>
                <div className="h-2 w-full bg-slate-700 rounded"></div>
                <div className="h-2 w-5/6 bg-slate-700 rounded"></div>
                <div className="h-2 w-4/6 bg-slate-700 rounded"></div>
              </div>

              {/* Stamped image proxy */}
              <div
                className="absolute border-2 border-amber-500 bg-amber-400/20 rounded flex items-center justify-center text-[9px] font-mono font-bold text-amber-700"
                style={{
                  left: `${(positionX / 500) * 100}%`,
                  bottom: `${(positionY / 700) * 100}%`,
                  width: `${(stampWidth / 500) * 100}%`,
                  height: `${(stampHeight / 700) * 100}%`,
                }}
              >
                IMAGE
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
