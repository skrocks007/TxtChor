import React, { useState } from 'react';
import { Dropzone, UploadedFileItem } from '../components/Dropzone';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { repairPdf } from '../engine/pdfOps';
import { downloadFile } from '../utils/download';
import { Wrench, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';

interface RepairToolProps {
  onBack: () => void;
}

export const RepairTool: React.FC<RepairToolProps> = ({ onBack }) => {
  const tool = TOOLS.find((t) => t.id === 'repair')!;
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

  const handleRepair = async () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    try {
      const repairedBytes = await repairPdf(files[0].buffer);
      const filename = `${files[0].file.name.replace(/\.pdf$/i, '')}_repaired.pdf`;
      downloadFile(repairedBytes, filename);
      setIsSuccess(true);
    } catch (err: any) {
      alert('PDF Repair failed: ' + (err.message || 'The PDF structure is too heavily damaged to salvage.'));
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
            label="Upload Damaged or Corrupt PDF"
            sublabel="Rebuilds corrupted cross-reference xref tables, trailer dictionaries, and stream headers."
          />
        </div>
      ) : (
        <div className="max-w-xl mx-auto space-y-6">
          <div className="p-6 rounded-2xl bg-obsidian-900 border border-white/10 space-y-5">
            <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
              <Wrench className="w-4 h-4 text-amber-400" />
              <span>Diagnostic & Structural Recovery</span>
            </h3>

            <p className="text-xs text-slate-400 leading-relaxed">
              TxtChor's repair engine ignores non-standard EOF tokens, tolerates broken xref offset pointers, and reconstructs standard PDF object tree tables from ground up.
            </p>

            <button
              onClick={handleRepair}
              disabled={isProcessing}
              className="w-full py-3 px-4 rounded-xl font-medium text-sm text-white bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Reconstructing PDF Object Table...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Repair & Download PDF</span>
                </>
              )}
            </button>

            {isSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3 text-emerald-400 text-xs">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Document successfully repaired and downloaded!</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
