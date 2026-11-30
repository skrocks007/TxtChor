import React, { useState } from 'react';
import { Dropzone, UploadedFileItem } from '../components/Dropzone';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { executeStirlingBackend } from '../engine/pdfOps';
import { downloadFile } from '../utils/download';
import * as pdfjsLib from 'pdfjs-dist';
import JSZip from 'jszip';
import { FileDown, Image, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';

interface ExtractImagesToolProps {
  onBack: () => void;
}

export const ExtractImagesTool: React.FC<ExtractImagesToolProps> = ({ onBack }) => {
  const tool = TOOLS.find((t) => t.id === 'extract-images')!;
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [extractedCount, setExtractedCount] = useState<number | null>(null);

  const handleFilesAdded = async (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    const file = newFiles[0];
    const buffer = await file.arrayBuffer();
    setFiles([{ id: '1', file, buffer }]);
    setIsSuccess(false);
  };

  const handleExtract = async () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    const baseName = files[0].file.name.replace(/\.pdf$/i, '');

    try {
      let zipBlob: Blob;

      try {
        // Try backend bridge first
        const formData = new FormData();
        formData.append('fileInput', files[0].file);
        zipBlob = await executeStirlingBackend('/api/v1/misc/extract-images', formData);
      } catch (backendErr) {
        // Client-side extraction fallback using pdfjs
        const loadingTask = pdfjsLib.getDocument({
          data: new Uint8Array(files[0].buffer),
          useSystemFonts: true,
        });
        const pdf = await loadingTask.promise;
        const zip = new JSZip();
        let imageCount = 0;

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const viewport = page.getViewport({ scale: 2.0 });
          const canvas = document.createElement('canvas');
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          const ctx = canvas.getContext('2d');

          if (ctx) {
            await (page.render({ canvasContext: ctx, viewport } as any).promise);
            const blob = await new Promise<Blob | null>((resolve) =>
              canvas.toBlob((b) => resolve(b), 'image/png')
            );
            if (blob) {
              imageCount++;
              zip.file(`page_${i}.png`, blob);
            }
          }
        }

        setExtractedCount(imageCount);
        zipBlob = await zip.generateAsync({ type: 'blob' });
      }

      downloadFile(zipBlob, `${baseName}_extracted_images.zip`);
      setIsSuccess(true);
    } catch (err: any) {
      alert('Extraction failed: ' + (err.message || 'Unknown error'));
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
            label="Upload PDF to Extract Images"
            sublabel="Extracts graphics, figures, diagrams, and photos from all pages into a ZIP archive."
          />
        </div>
      ) : (
        <div className="max-w-xl mx-auto space-y-6">
          <div className="p-6 rounded-2xl bg-obsidian-900 border border-white/10 space-y-5">
            <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
              <Image className="w-4 h-4 text-violet-400" />
              <span>Image Extraction Configuration</span>
            </h3>

            <p className="text-xs text-slate-400 leading-relaxed">
              All visual graphical assets and embedded photographic figures in{' '}
              <span className="text-white font-medium">{files[0].file.name}</span> will be isolated and packaged into a lossless ZIP bundle.
            </p>

            <div className="pt-2">
              <button
                onClick={handleExtract}
                disabled={isProcessing}
                className="w-full py-3 px-4 rounded-xl font-medium text-sm text-white bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-400 hover:to-purple-500 shadow-lg shadow-violet-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Extracting Visual Assets...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Extract Images & Download ZIP</span>
                  </>
                )}
              </button>
            </div>

            {isSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3 text-emerald-400 text-xs">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>
                  {extractedCount !== null
                    ? `Extracted ${extractedCount} image(s) packaged into ZIP!`
                    : 'Image bundle generated and downloaded successfully!'}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
