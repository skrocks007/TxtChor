import React, { useState } from 'react';
import { Dropzone, UploadedFileItem } from '../components/Dropzone';
import { ToolHeader } from '../components/ToolHeader';
import { TOOLS } from '../config/tools';
import { executeStirlingBackend } from '../engine/pdfOps';
import { extractTextFromPdf } from '../engine/pdfText';
import { downloadFile } from '../utils/download';
import { FileType2, Loader2, Sparkles, CheckCircle2, FileText, Code, Table } from 'lucide-react';

interface OfficeConvertToolProps {
  onBack: () => void;
}

type OutputFormat = 'word' | 'markdown' | 'html' | 'csv';

export const OfficeConvertTool: React.FC<OfficeConvertToolProps> = ({ onBack }) => {
  const tool = TOOLS.find((t) => t.id === 'convert-office')!;
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [format, setFormat] = useState<OutputFormat>('word');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleFilesAdded = async (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    const file = newFiles[0];
    const buffer = await file.arrayBuffer();
    setFiles([{ id: '1', file, buffer }]);
    setIsSuccess(false);
  };

  const handleConvert = async () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    const baseName = files[0].file.name.replace(/\.pdf$/i, '');

    try {
      if (format === 'word') {
        const formData = new FormData();
        formData.append('fileInput', files[0].file);
        formData.append('outputFormat', 'docx');

        const resultBlob = await executeStirlingBackend('/api/v1/convert/pdf/word', formData);
        downloadFile(resultBlob, `${baseName}.docx`);
      } else if (format === 'markdown') {
        const extracted = await extractTextFromPdf(files[0].buffer);
        let md = `# ${baseName}\n\n`;
        extracted.pages.forEach((p) => {
          md += `## Page ${p.pageNumber}\n\n${p.text}\n\n---\n\n`;
        });
        downloadFile(md, `${baseName}.md`, 'text/markdown');
      } else if (format === 'html') {
        const extracted = await extractTextFromPdf(files[0].buffer);
        let html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${baseName}</title><style>body{font-family:sans-serif;max-width:800px;margin:40px auto;padding:0 20px;line-height:1.6;color:#1e293b}h1{border-bottom:2px solid #e2e8f0;padding-bottom:8px}.page{margin-bottom:40px;padding:24px;background:#f8fafc;border-radius:12px;border:1px solid #e2e8f0}</style></head><body><h1>${baseName}</h1>`;
        extracted.pages.forEach((p) => {
          html += `<div class="page"><h3>Page ${p.pageNumber}</h3><p>${p.text.replace(/\n/g, '<br/>')}</p></div>`;
        });
        html += `</body></html>`;
        downloadFile(html, `${baseName}.html`, 'text/html');
      } else if (format === 'csv') {
        const extracted = await extractTextFromPdf(files[0].buffer);
        let csv = 'Page,LineNumber,Content\n';
        extracted.pages.forEach((p) => {
          const lines = p.text.split('\n');
          lines.forEach((l, idx) => {
            const escaped = `"${l.replace(/"/g, '""')}"`;
            csv += `${p.pageNumber},${idx + 1},${escaped}\n`;
          });
        });
        downloadFile(csv, `${baseName}.csv`, 'text/csv');
      }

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

      {files.length === 0 ? (
        <div className="max-w-xl mx-auto mt-8">
          <Dropzone
            files={files}
            onFilesAdded={handleFilesAdded}
            onRemoveFile={() => {}}
            label="Upload PDF to Convert"
            sublabel="Export to Microsoft Word (.docx), Markdown, semantic HTML, or CSV tables."
          />
        </div>
      ) : (
        <div className="max-w-xl mx-auto space-y-6">
          <div className="p-6 rounded-2xl bg-obsidian-900 border border-white/10 space-y-5">
            <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
              <FileType2 className="w-4 h-4 text-violet-400" />
              <span>Target Export Format</span>
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <button
                type="button"
                onClick={() => setFormat('word')}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${format === 'word' ? 'bg-violet-500/15 border-violet-500/50 text-white' : 'bg-obsidian-950 border-white/5 text-slate-400 hover:border-white/10'}`}
              >
                <div className="font-semibold flex items-center gap-2 mb-1">
                  <FileText className="w-4 h-4 text-blue-400" />
                  <span>Word (.docx)</span>
                </div>
                <div className="text-[11px] text-slate-400">Editable Office document</div>
              </button>

              <button
                type="button"
                onClick={() => setFormat('markdown')}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${format === 'markdown' ? 'bg-violet-500/15 border-violet-500/50 text-white' : 'bg-obsidian-950 border-white/5 text-slate-400 hover:border-white/10'}`}
              >
                <div className="font-semibold flex items-center gap-2 mb-1">
                  <Code className="w-4 h-4 text-emerald-400" />
                  <span>Markdown (.md)</span>
                </div>
                <div className="text-[11px] text-slate-400">Structured markdown notes</div>
              </button>

              <button
                type="button"
                onClick={() => setFormat('html')}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${format === 'html' ? 'bg-violet-500/15 border-violet-500/50 text-white' : 'bg-obsidian-950 border-white/5 text-slate-400 hover:border-white/10'}`}
              >
                <div className="font-semibold flex items-center gap-2 mb-1">
                  <FileType2 className="w-4 h-4 text-amber-400" />
                  <span>HTML (.html)</span>
                </div>
                <div className="text-[11px] text-slate-400">Semantic web page</div>
              </button>

              <button
                type="button"
                onClick={() => setFormat('csv')}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${format === 'csv' ? 'bg-violet-500/15 border-violet-500/50 text-white' : 'bg-obsidian-950 border-white/5 text-slate-400 hover:border-white/10'}`}
              >
                <div className="font-semibold flex items-center gap-2 mb-1">
                  <Table className="w-4 h-4 text-cyan-400" />
                  <span>CSV Table (.csv)</span>
                </div>
                <div className="text-[11px] text-slate-400">Spreadsheet table rows</div>
              </button>
            </div>

            <div className="pt-2">
              <button
                onClick={handleConvert}
                disabled={isProcessing}
                className="w-full py-3 px-4 rounded-xl font-medium text-sm text-white bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-400 hover:to-indigo-500 shadow-lg shadow-violet-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Converting Document...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Convert & Download File</span>
                  </>
                )}
              </button>
            </div>

            {isSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3 text-emerald-400 text-xs">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Conversion complete! Your document has been downloaded.</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
