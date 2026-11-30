import React, { useState } from 'react';
import { Dropzone, UploadedFileItem } from '../components/Dropzone';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { sanitizePdf } from '../engine/pdfOps';
import { downloadFile } from '../utils/download';
import { ShieldAlert, ShieldCheck, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';

interface SanitizeToolProps {
  onBack: () => void;
}

export const SanitizeTool: React.FC<SanitizeToolProps> = ({ onBack }) => {
  const tool = TOOLS.find((t) => t.id === 'sanitize')!;
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleFilesAdded = async (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    const file = newFiles[0];
    const buffer = await file.arrayBuffer();
    setFiles([{ id: '1', file, buffer }]);
    setIsSuccess(false);
  };

  const handleSanitize = async () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    try {
      const sanitizedBytes = await sanitizePdf(files[0].buffer);
      const filename = `${files[0].file.name.replace(/\.pdf$/i, '')}_sanitized.pdf`;
      downloadFile(sanitizedBytes, filename);
      setIsSuccess(true);
    } catch (err: any) {
      alert('Sanitization failed: ' + (err.message || 'Unknown error'));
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
            label="Upload PDF to Sanitize"
            sublabel="Removes all hidden metadata, author identities, scripts, and tracking tags."
          />
        </div>
      ) : (
        <div className="max-w-xl mx-auto space-y-6">
          <div className="p-6 rounded-2xl bg-obsidian-900 border border-white/10 space-y-5">
            <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              <span>Sanitization Scope</span>
            </h3>

            <div className="space-y-3 text-xs text-slate-300">
              <div className="flex items-start gap-2.5 p-3 rounded-lg bg-obsidian-950/60 border border-white/5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-medium text-white">Metadata Stripping:</span> Clears Title, Author, Subject, Creator, and Producer.
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-lg bg-obsidian-950/60 border border-white/5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-medium text-white">Form & Script Purge:</span> Flattens form fields and strips unreferenced JavaScript action dictionaries.
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-lg bg-obsidian-950/60 border border-white/5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-medium text-white">Object Stream Compression:</span> Rebuilds clean object streams without orphaned tracking objects.
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={handleSanitize}
                disabled={isProcessing}
                className="w-full py-3 px-4 rounded-xl font-medium text-sm text-white bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-400 hover:to-red-500 shadow-lg shadow-rose-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sanitizing Document...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Sanitize & Download PDF</span>
                  </>
                )}
              </button>
            </div>

            {isSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3 text-emerald-400 text-xs">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Sanitized PDF downloaded successfully! All tracking metadata cleared.</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
