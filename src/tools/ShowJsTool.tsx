import React, { useState } from 'react';
import { Dropzone, UploadedFileItem } from '../components/Dropzone';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { inspectJavaScript } from '../engine/pdfOps';
import { Code2, ShieldAlert, CheckCircle2, Copy, Check } from 'lucide-react';

interface ShowJsToolProps {
  onBack: () => void;
}

export const ShowJsTool: React.FC<ShowJsToolProps> = ({ onBack }) => {
  const tool = TOOLS.find((t) => t.id === 'show-js')!;
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [scripts, setScripts] = useState<string[] | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleFilesAdded = async (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    const file = newFiles[0];
    const buffer = await file.arrayBuffer();
    setFiles([{ id: '1', file, buffer }]);

    const foundScripts = await inspectJavaScript(buffer);
    setScripts(foundScripts);
  };

  const handleCopy = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <ToolHeader
        tool={tool}
        onBack={onBack}
        onReset={() => {
          setFiles([]);
          setScripts(null);
        }}
        hasFiles={files.length > 0}
      />

      {files.length === 0 ? (
        <div className="max-w-xl mx-auto mt-8">
          <Dropzone
            files={files}
            onFilesAdded={handleFilesAdded}
            onRemoveFile={() => {}}
            label="Upload PDF to Inspect JavaScript"
            sublabel="Audits embedded action streams, macros, and executable script payloads."
          />
        </div>
      ) : (
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="p-6 rounded-2xl bg-obsidian-900 border border-white/10 space-y-4">
            <h3 className="text-sm font-semibold text-white tracking-tight flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-rose-400" />
                <span>JavaScript Security Audit</span>
              </span>
              <span className={`text-xs px-2.5 py-1 rounded-full border ${scripts && scripts.length > 0 ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'}`}>
                {scripts && scripts.length > 0 ? `${scripts.length} Script(s) Detected` : 'Clean • 0 Scripts'}
              </span>
            </h3>

            {scripts && scripts.length === 0 ? (
              <div className="p-6 rounded-xl bg-obsidian-950/60 border border-white/5 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                <p className="text-sm font-medium text-white">No Embedded JavaScript Found</p>
                <p className="text-xs text-slate-400">
                  This document has no active JavaScript streams or executable action dictionaries. It is safe from PDF script injection.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-start gap-2.5 text-rose-300 text-xs">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Warning: This document contains embedded JavaScript. Review the code below or use the <strong>Sanitize PDF</strong> tool to neutralize them.
                  </span>
                </div>

                <div className="space-y-3">
                  {scripts?.map((script, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-obsidian-950 border border-white/10 space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Script Block #{idx + 1}</span>
                        <button
                          onClick={() => handleCopy(script, idx)}
                          className="flex items-center gap-1.5 px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
                        >
                          {copiedIndex === idx ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span className="text-[10px]">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span className="text-[10px]">Copy Script</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="p-3 rounded-lg bg-obsidian-900 border border-white/5 text-xs text-rose-300 font-mono overflow-x-auto whitespace-pre-wrap">
                        {script}
                      </pre>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
