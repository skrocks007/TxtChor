import React, { useState } from 'react';
import { Dropzone, UploadedFileItem } from '../components/Dropzone';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { protectPdf, unlockPdf } from '../engine/pdfOps';
import { downloadFile } from '../utils/download';
import { Lock, Unlock, Loader2, Sparkles, CheckCircle2, Eye, EyeOff } from 'lucide-react';

interface SecurityToolProps {
  mode: 'protect' | 'unlock';
  onBack: () => void;
}

export const SecurityTool: React.FC<SecurityToolProps> = ({ mode, onBack }) => {
  const toolId = mode === 'protect' ? 'protect-pdf' : 'unlock-pdf';
  const tool = TOOLS.find((t) => t.id === toolId)!;
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleFilesAdded = async (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    const file = newFiles[0];
    const buffer = await file.arrayBuffer();
    setFiles([{ id: '1', file, buffer }]);
    setIsSuccess(false);
  };

  const handleExecute = async () => {
    if (files.length === 0) return;

    if (mode === 'protect' && !password.trim()) {
      alert('Please enter a password to protect the document.');
      return;
    }

    setIsProcessing(true);
    try {
      let result: Uint8Array;
      let filename: string;

      if (mode === 'protect') {
        result = await protectPdf(files[0].buffer, password);
        filename = `${files[0].file.name.replace(/\.pdf$/i, '')}_protected.pdf`;
      } else {
        result = await unlockPdf(files[0].buffer, password);
        filename = `${files[0].file.name.replace(/\.pdf$/i, '')}_unlocked.pdf`;
      }

      downloadFile(result, filename);
      setIsSuccess(true);
    } catch (err: any) {
      alert((mode === 'protect' ? 'Protection' : 'Decryption') + ' failed: ' + (err.message || 'Unknown error'));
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
          setPassword('');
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
            label={mode === 'protect' ? 'Upload PDF to Protect with Password' : 'Upload Password-Protected PDF to Unlock'}
            sublabel="Direct client-side encryption & decryption. Safe & private."
          />
        </div>
      ) : (
        <div className="max-w-md mx-auto p-6 rounded-2xl bg-obsidian-900 border border-white/10 space-y-5">
          <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-rose-400" />
            <span>{mode === 'protect' ? 'Encryption Settings' : 'Decryption Settings'}</span>
          </h3>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">
              {mode === 'protect' ? 'Set Document Password' : 'Enter Password (if required)'}
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password..."
                className="w-full px-4 py-3 rounded-xl bg-obsidian-950 border border-white/10 text-white font-mono text-sm focus:outline-none focus:border-rose-500 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {mode === 'protect' && (
              <p className="text-[11px] text-slate-400 mt-1">
                Anyone attempting to open this PDF will be required to enter this password.
              </p>
            )}
          </div>

          <button
            onClick={handleExecute}
            disabled={isProcessing || (mode === 'protect' && !password.trim())}
            className="w-full py-3.5 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-rose-500 to-red-600 text-white flex items-center justify-center gap-2 transition-all shadow-lg hover:scale-[1.02] disabled:opacity-50"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{mode === 'protect' ? 'Encrypting Document...' : 'Unlocking Document...'}</span>
              </>
            ) : mode === 'protect' ? (
              <>
                <Lock className="w-4 h-4" />
                <span>Protect & Download</span>
              </>
            ) : (
              <>
                <Unlock className="w-4 h-4" />
                <span>Unlock & Download</span>
              </>
            )}
          </button>

          {isSuccess && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{mode === 'protect' ? 'Encrypted' : 'Unlocked'} PDF downloaded successfully!</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
