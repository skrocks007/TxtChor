import React, { useState } from 'react';
import { Dropzone, UploadedFileItem } from '../components/Dropzone';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { flattenPdf } from '../engine/pdfOps';
import { downloadFile } from '../utils/download';
import { Layers, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';

interface FlattenToolProps {
  onBack: () => void;
}

export const FlattenTool: React.FC<FlattenToolProps> = ({ onBack }) => {
  const tool = TOOLS.find((t) => t.id === 'flatten')!;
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

  const handleFlatten = async () => {
    if (files.length === 0) return;

    setIsProcessing(true);
    try {
      const flattened = await flattenPdf(files[0].buffer);
      const name = `${files[0].file.name.replace(/\.pdf$/i, '')}_flattened.pdf`;
      downloadFile(flattened, name);
      setIsSuccess(true);
    } catch (err: any) {
      alert('Flattening failed: ' + (err.message || 'Unknown error'));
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
            label="Upload PDF to Flatten Forms & Annotations"
            sublabel="Locks interactive fields, checkmarks, and notes permanently into page content."
          />
        </div>
      ) : (
        <div className="max-w-md mx-auto p-6 rounded-2xl bg-obsidian-900 border border-white/10 space-y-5 text-center">
          <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
            <Layers className="w-6 h-6" />
          </div>

          <div>
            <h4 className="text-base font-bold text-white">Flatten Interactive Elements</h4>
            <p className="text-xs text-slate-400 mt-1">
              All fillable form fields, digital textboxes, checkboxes, and notes will be converted into uneditable standard PDF vector text and graphics.
            </p>
          </div>

          <button
            onClick={handleFlatten}
            disabled={isProcessing}
            className="w-full py-3.5 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-rose-500 to-amber-600 text-white flex items-center justify-center gap-2 transition-all shadow-lg hover:scale-[1.02]"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Flattening Form Fields...</span>
              </>
            ) : (
              <>
                <Layers className="w-4 h-4" />
                <span>Flatten & Download</span>
              </>
            )}
          </button>

          {isSuccess && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs text-left">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>Flattened PDF downloaded successfully!</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
