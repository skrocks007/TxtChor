import React, { useState } from 'react';
import { Dropzone, UploadedFileItem } from '../components/Dropzone';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { imagesToPdf } from '../engine/pdfConvert';
import { downloadFile } from '../utils/download';
import { Image, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';

interface ImagesToPdfToolProps {
  onBack: () => void;
}

export const ImagesToPdfTool: React.FC<ImagesToPdfToolProps> = ({ onBack }) => {
  const tool = TOOLS.find((t) => t.id === 'images-to-pdf')!;
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [outputName, setOutputName] = useState('images_converted.pdf');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleFilesAdded = async (newFiles: File[]) => {
    const newItems: UploadedFileItem[] = [];
    for (const f of newFiles) {
      const buffer = await f.arrayBuffer();
      newItems.push({
        id: Math.random().toString(36).substring(7),
        file: f,
        buffer,
      });
    }
    setFiles((prev) => [...prev, ...newItems]);
    setIsSuccess(false);
  };

  const handleRemove = (id: string) => {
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

  const handleConvert = async () => {
    if (files.length === 0) return;

    setIsProcessing(true);
    try {
      const imagePayloads = files.map((f) => ({
        name: f.file.name,
        buffer: f.buffer,
        type: f.file.type,
      }));

      const pdfBytes = await imagesToPdf(imagePayloads);
      const name = outputName.endsWith('.pdf') ? outputName : `${outputName}.pdf`;
      downloadFile(pdfBytes, name);
      setIsSuccess(true);
    } catch (err: any) {
      alert('Conversion failed: ' + (err.message || 'Unknown error'));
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-4">
          <Dropzone
            files={files}
            onFilesAdded={handleFilesAdded}
            onRemoveFile={handleRemove}
            onReorderFiles={handleReorder}
            accept="image/png,image/jpeg,image/webp"
            multiple={true}
            maxFiles={50}
            label="Upload Images (PNG / JPG / WEBP)"
            sublabel="Drag & drop to order your images into PDF pages."
          />
        </div>

        <div className="space-y-4">
          <div className="p-5 rounded-2xl bg-obsidian-900 border border-white/10 space-y-4">
            <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-400" />
              <span>Conversion Settings</span>
            </h3>

            <div className="p-3 rounded-xl bg-obsidian-950 border border-white/5 space-y-1 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Total Images:</span>
                <span className="font-semibold text-white">{files.length}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Resulting Pages:</span>
                <span className="font-semibold text-violet-400">{files.length} pages</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Target Filename</label>
              <input
                type="text"
                value={outputName}
                onChange={(e) => setOutputName(e.target.value)}
                placeholder="images_converted.pdf"
                className="w-full px-3 py-2 rounded-xl bg-obsidian-950 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-violet-500"
              />
            </div>

            <button
              onClick={handleConvert}
              disabled={files.length === 0 || isProcessing}
              className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg ${
                files.length > 0 && !isProcessing
                  ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white hover:scale-[1.02]'
                  : 'bg-white/10 text-slate-500 cursor-not-allowed'
              }`}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Converting Images...</span>
                </>
              ) : (
                <>
                  <Image className="w-4 h-4" />
                  <span>Convert & Download</span>
                </>
              )}
            </button>

            {isSuccess && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>PDF successfully generated and downloaded!</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
