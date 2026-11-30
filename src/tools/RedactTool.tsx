import React, { useState } from 'react';
import { Dropzone, UploadedFileItem } from '../components/Dropzone';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { redactPdf, getPdfInfo, RedactBox } from '../engine/pdfOps';
import { downloadFile } from '../utils/download';
import { Shield, Plus, Trash2, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';

interface RedactToolProps {
  onBack: () => void;
}

export const RedactTool: React.FC<RedactToolProps> = ({ onBack }) => {
  const tool = TOOLS.find((t) => t.id === 'redact')!;
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [pageCount, setPageCount] = useState(1);
  const [boxes, setBoxes] = useState<RedactBox[]>([
    { pageIndex: 0, x: 50, y: 700, width: 250, height: 30 },
  ]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleFilesAdded = async (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    const file = newFiles[0];
    const buffer = await file.arrayBuffer();
    setFiles([{ id: '1', file, buffer }]);

    const info = await getPdfInfo(buffer);
    setPageCount(info.pageCount);
    setBoxes([{ pageIndex: 0, x: 50, y: 700, width: 250, height: 30 }]);
    setIsSuccess(false);
  };

  const addBox = () => {
    setBoxes([...boxes, { pageIndex: 0, x: 50, y: 500, width: 200, height: 25 }]);
  };

  const removeBox = (index: number) => {
    setBoxes(boxes.filter((_, i) => i !== index));
  };

  const updateBox = (index: number, key: keyof RedactBox, val: number) => {
    const updated = [...boxes];
    updated[index] = { ...updated[index], [key]: val };
    setBoxes(updated);
  };

  const handleRedact = async () => {
    if (files.length === 0 || boxes.length === 0) return;
    setIsProcessing(true);
    try {
      const redactedBytes = await redactPdf(files[0].buffer, boxes);
      const filename = `${files[0].file.name.replace(/\.pdf$/i, '')}_redacted.pdf`;
      downloadFile(redactedBytes, filename);
      setIsSuccess(true);
    } catch (err: any) {
      alert('Redaction failed: ' + (err.message || 'Unknown error'));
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
          setBoxes([]);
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
            label="Upload PDF to Redact"
            sublabel="Black out confidential text, social security numbers, or sensitive graphics permanently."
          />
        </div>
      ) : (
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="p-6 rounded-2xl bg-obsidian-900 border border-white/10 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
                <Shield className="w-4 h-4 text-rose-400" />
                <span>Active Redaction Zones ({boxes.length})</span>
              </h3>

              <button
                onClick={addBox}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-medium text-white transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-rose-400" />
                <span>Add Redaction Box</span>
              </button>
            </div>

            <div className="space-y-3">
              {boxes.map((box, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-obsidian-950 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-300">Censor Box #{idx + 1}</span>
                    <button
                      onClick={() => removeBox(idx)}
                      className="p-1 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                      title="Remove Box"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                    <div>
                      <label className="text-slate-400 block mb-1">Target Page</label>
                      <select
                        value={box.pageIndex}
                        onChange={(e) => updateBox(idx, 'pageIndex', parseInt(e.target.value, 10))}
                        className="w-full bg-obsidian-900 border border-white/10 rounded-lg px-2 py-1.5 text-white"
                      >
                        {Array.from({ length: pageCount }).map((_, pIdx) => (
                          <option key={pIdx} value={pIdx}>Page {pIdx + 1}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-slate-400 block mb-1">X Offset (pt)</label>
                      <input
                        type="number"
                        value={box.x}
                        onChange={(e) => updateBox(idx, 'x', parseFloat(e.target.value) || 0)}
                        className="w-full bg-obsidian-900 border border-white/10 rounded-lg px-2 py-1.5 text-white"
                      />
                    </div>

                    <div>
                      <label className="text-slate-400 block mb-1">Y Offset (pt)</label>
                      <input
                        type="number"
                        value={box.y}
                        onChange={(e) => updateBox(idx, 'y', parseFloat(e.target.value) || 0)}
                        className="w-full bg-obsidian-900 border border-white/10 rounded-lg px-2 py-1.5 text-white"
                      />
                    </div>

                    <div>
                      <label className="text-slate-400 block mb-1">Width (pt)</label>
                      <input
                        type="number"
                        value={box.width}
                        onChange={(e) => updateBox(idx, 'width', parseFloat(e.target.value) || 10)}
                        className="w-full bg-obsidian-900 border border-white/10 rounded-lg px-2 py-1.5 text-white"
                      />
                    </div>

                    <div>
                      <label className="text-slate-400 block mb-1">Height (pt)</label>
                      <input
                        type="number"
                        value={box.height}
                        onChange={(e) => updateBox(idx, 'height', parseFloat(e.target.value) || 10)}
                        className="w-full bg-obsidian-900 border border-white/10 rounded-lg px-2 py-1.5 text-white"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <button
                onClick={handleRedact}
                disabled={isProcessing || boxes.length === 0}
                className="w-full py-3 px-4 rounded-xl font-medium text-sm text-white bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-400 hover:to-red-500 shadow-lg shadow-rose-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Applying Redactions...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Censor & Download Redacted PDF</span>
                  </>
                )}
              </button>
            </div>

            {isSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3 text-emerald-400 text-xs">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Redacted PDF downloaded! Redacted regions permanently overwritten.</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
