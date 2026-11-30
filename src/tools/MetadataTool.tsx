import React, { useState } from 'react';
import { Dropzone, UploadedFileItem } from '../components/Dropzone';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { getDetailedPdfInfo, changeMetadata, DetailedPdfInfo } from '../engine/pdfOps';
import { downloadFile } from '../utils/download';
import { Info, Loader2, Sparkles, CheckCircle2, Save } from 'lucide-react';

interface MetadataToolProps {
  onBack: () => void;
}

export const MetadataTool: React.FC<MetadataToolProps> = ({ onBack }) => {
  const tool = TOOLS.find((t) => t.id === 'metadata')!;
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [details, setDetails] = useState<DetailedPdfInfo | null>(null);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [subject, setSubject] = useState('');
  const [keywords, setKeywords] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleFilesAdded = async (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    const file = newFiles[0];
    const buffer = await file.arrayBuffer();
    setFiles([{ id: '1', file, buffer }]);
    setIsProcessing(true);

    try {
      const info = await getDetailedPdfInfo(buffer);
      setDetails(info);
      setTitle(info.title === 'None' ? '' : info.title);
      setAuthor(info.author === 'None' ? '' : info.author);
      setSubject(info.subject === 'None' ? '' : info.subject);
      setKeywords(info.keywords === 'None' ? '' : info.keywords);
    } catch (e: any) {
      alert('Failed to read metadata: ' + (e.message || 'Unknown error'));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSave = async () => {
    if (files.length === 0) return;

    setIsProcessing(true);
    try {
      const updated = await changeMetadata(files[0].buffer, {
        title,
        author,
        subject,
        keywords: keywords.split(',').map((k) => k.trim()).filter(Boolean),
      });

      const name = `${files[0].file.name.replace(/\.pdf$/i, '')}_meta.pdf`;
      downloadFile(updated, name);
      setIsSuccess(true);
    } catch (err: any) {
      alert('Failed to save metadata: ' + (err.message || 'Unknown error'));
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
          setDetails(null);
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
            label="Upload PDF to Inspect & Edit Metadata"
            sublabel="Title, Author, Subject, Keywords, Creator, and Page Dimensions."
          />
        </div>
      ) : isProcessing && !details ? (
        <div className="flex flex-col items-center justify-center p-16 space-y-4">
          <Loader2 className="w-10 h-10 text-violet-400 animate-spin" />
          <p className="text-white font-medium">Inspecting document metadata...</p>
        </div>
      ) : details ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Edit Form */}
          <div className="p-6 rounded-2xl bg-obsidian-900 border border-white/10 space-y-4">
            <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-400" />
              <span>Edit Document Properties</span>
            </h3>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Document Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Title..."
                className="w-full px-3 py-2 rounded-xl bg-obsidian-950 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-violet-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Author</label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Author name..."
                className="w-full px-3 py-2 rounded-xl bg-obsidian-950 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-violet-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Subject</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject / Topic..."
                className="w-full px-3 py-2 rounded-xl bg-obsidian-950 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-violet-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Keywords (comma separated)</label>
              <input
                type="text"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="report, invoice, 2026..."
                className="w-full px-3 py-2 rounded-xl bg-obsidian-950 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-violet-500"
              />
            </div>

            <button
              onClick={handleSave}
              disabled={isProcessing}
              className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-violet-500 to-indigo-600 text-white flex items-center justify-center gap-2 transition-all shadow-lg hover:scale-[1.02]"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving Metadata...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save & Download PDF</span>
                </>
              )}
            </button>

            {isSuccess && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>Updated PDF downloaded successfully!</span>
              </div>
            )}
          </div>

          {/* Technical Diagnostics */}
          <div className="p-6 rounded-2xl bg-obsidian-900 border border-white/10 space-y-4">
            <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
              <Info className="w-4 h-4 text-cyan-400" />
              <span>Technical Inspection</span>
            </h3>

            <div className="space-y-2 text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-obsidian-950 border border-white/5 flex justify-between">
                <span className="text-slate-400">Page Count:</span>
                <span className="font-bold text-white">{details.pageCount}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-obsidian-950 border border-white/5 flex justify-between">
                <span className="text-slate-400">Dimensions:</span>
                <span className="text-cyan-400">
                  {Math.round(details.firstPageDimensions.width)} × {Math.round(details.firstPageDimensions.height)} pt
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-obsidian-950 border border-white/5 flex justify-between">
                <span className="text-slate-400">Creator Tool:</span>
                <span className="text-slate-300 truncate max-w-[160px]">{details.creator}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-obsidian-950 border border-white/5 flex justify-between">
                <span className="text-slate-400">PDF Producer:</span>
                <span className="text-slate-300 truncate max-w-[160px]">{details.producer}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-obsidian-950 border border-white/5 flex justify-between">
                <span className="text-slate-400">Creation Date:</span>
                <span className="text-slate-300">{details.creationDate.split('T')[0]}</span>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
